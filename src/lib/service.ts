import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import {
  createExperimentSchema,
  createFlagSchema,
  decideSchema,
  trackSchema,
} from "./schemas.ts";
import { assignVariant } from "./hashing.ts";
import { computeStats, visitorOutcomes, type OutcomeEvent } from "./stats.ts";
export interface Experiment {
  id: string;
  key: string;
  name: string;
  status: string;
  goalEvent: string;
  variants: { id: string; key: string; name: string; weight: number }[];
}
export interface FlipStore {
  keyId(key: string): Promise<string | null>;
  flags(tenant: string): Promise<unknown[]>;
  flag(
    tenant: string,
    key: string,
  ): Promise<{ key: string; enabled: boolean } | null>;
  experiments(tenant: string, runningOnly?: boolean): Promise<unknown[]>;
  experiment(
    tenant: string,
    value: string,
    byKey?: boolean,
  ): Promise<Experiment | null>;
  createFlag(
    tenant: string,
    input: z.infer<typeof createFlagSchema>,
  ): Promise<unknown>;
  patchFlag(
    tenant: string,
    id: string,
    enabled: boolean,
  ): Promise<unknown | null>;
  createExperiment(
    tenant: string,
    input: z.infer<typeof createExperimentSchema>,
  ): Promise<unknown>;
  patchExperiment(
    tenant: string,
    id: string,
    status: string,
  ): Promise<unknown | null>;
  events(tenant: string, experimentId: string): Promise<OutcomeEvent[]>;
  exposed(
    tenant: string,
    experimentId: string,
    variantId: string,
    visitorId: string,
  ): Promise<boolean>;
  record(
    tenant: string,
    input: {
      type: "exposure" | "conversion";
      experimentId: string;
      variantId: string;
      visitorId: string;
      eventName?: string;
      metadata?: Record<string, unknown>;
    },
  ): Promise<void>;
}
function bearer(request: Request) {
  return (
    request.headers.get("authorization")?.match(/^Bearer ([^\s]+)$/)?.[1] ??
    null
  );
}
const response = (error: string, status: number) =>
  Response.json({ error }, { status, headers: {"Cache-Control":"no-store"} });
function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
async function body(request: Request) {
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > 16384)
    throw Error("invalid-input");
  try {
    return JSON.parse(text);
  } catch {
    throw Error("invalid-input");
  }
}
export function flipHandlers(deps: {
  store: FlipStore;
  managementToken: () => string | undefined;
}) {
  const store = deps.store;
  async function authenticate(
    request: Request,
    management = false,
  ): Promise<string | Response> {
    let key: string | null;
    if (management) {
      const configured = deps.managementToken();
      if (!configured)
        return response(
          "Management is unavailable. The public dashboard is a read-only sample.",
          503,
        );
      const token = bearer(request);
      if (!token || !equal(token, configured))
        return response("Management authorisation required.", 401);
      key = request.headers.get("x-flip-tenant-key");
    } else key = bearer(request);
    if (!key || key.length > 200)
      return response("A valid tenant API key is required.", 401);
    const id = await store.keyId(key);
    return id ?? response("A valid tenant API key is required.", 401);
  }
  function protect(
    action: (
      request: Request,
      tenant: string,
      id?: string,
    ) => Promise<Response>,
    management = false,
  ) {
    return async (request: Request, id?: string) => {
      try {
        const tenant = await authenticate(request, management);
        const result = tenant instanceof Response ? tenant : await action(request, tenant, id);
        result.headers.set("Cache-Control","no-store");
        return result;
      } catch (error) {
        return response(
          error instanceof Error && error.message === "invalid-input"
            ? "Invalid request body."
            : "The request could not be completed.",
          error instanceof Error && error.message === "invalid-input"
            ? 400
            : 500,
        );
      }
    };
  }
  const parse = <T>(schema: z.ZodType<T>, input: unknown): T => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) throw Error("invalid-input");
    return parsed.data;
  };
  return {
    listExperiments: protect(
      async (_request, tenant) =>
        Response.json(await store.experiments(tenant)),
      true,
    ),
    createExperiment: protect(
      async (request, tenant) =>
        Response.json(
          await store.createExperiment(
            tenant,
            parse(createExperimentSchema, await body(request)),
          ),
          { status: 201 },
        ),
      true,
    ),
    patchExperiment: protect(async (request, tenant) => {
      const input = parse(
        z.object({
          id: z.string().min(1).max(200),
          status: z.enum(["draft", "running", "paused", "completed"]),
        }),
        await body(request),
      );
      const found = await store.patchExperiment(tenant, input.id, input.status);
      return found
        ? Response.json(found)
        : response("Experiment not found.", 404);
    }, true),
    listFlags: protect(
      async (_request, tenant) => Response.json(await store.flags(tenant)),
      true,
    ),
    createFlag: protect(
      async (request, tenant) =>
        Response.json(
          await store.createFlag(
            tenant,
            parse(createFlagSchema, await body(request)),
          ),
          { status: 201 },
        ),
      true,
    ),
    patchFlag: protect(async (request, tenant) => {
      const input = parse(
        z.object({ id: z.string().min(1).max(200), enabled: z.boolean() }),
        await body(request),
      );
      const found = await store.patchFlag(tenant, input.id, input.enabled);
      return found ? Response.json(found) : response("Flag not found.", 404);
    }, true),
    stats: protect(async (_request, tenant, id) => {
      if (!id || id.length > 200) return response("Experiment not found.", 404);
      const experiment = await store.experiment(tenant, id);
      if (!experiment) return response("Experiment not found.", 404);
      const counts = visitorOutcomes(
        experiment.variants,
        await store.events(tenant, experiment.id),
        experiment.goalEvent,
      );
      return Response.json({
        experiment,
        excludedVisitors: counts.excludedVisitors,
        ...computeStats(counts.variants),
      });
    }, true),
    keys: protect(
      async () =>
        response(
          "Key administration is unavailable until an owner identity model exists.",
          501,
        ),
      true,
    ),
    bootstrap: protect(async (_request, tenant) =>
      Response.json({
        flags: await store.flags(tenant),
        experiments: await store.experiments(tenant, true),
      }),
    ),
    decide: protect(async (request, tenant) => {
      const input = parse(decideSchema, await body(request));
      const flag = await store.flag(tenant, input.flagKey);
      if (flag)
        return Response.json({
          type: "flag",
          flagKey: flag.key,
          enabled: flag.enabled,
        });
      const experiment = await store.experiment(tenant, input.flagKey, true);
      if (!experiment) return response("Flag or experiment not found.", 404);
      if (experiment.status !== "running")
        return Response.json({
          type: "experiment",
          flagKey: experiment.key,
          status: experiment.status,
          variant: experiment.variants[0]?.key ?? "control",
        });
      const cookie = request.headers
        .get("cookie")
        ?.match(/(?:^|; )flip_vid=([^;]*)/)?.[1];
      let cookieId: string | undefined;
      try {
        cookieId = cookie ? decodeURIComponent(cookie) : undefined;
      } catch {}
      const visitorId = input.visitorId || cookieId || crypto.randomUUID();
      if (visitorId.length > 200)
        return response("Invalid visitor identity.", 400);
      if (!experiment.variants.length)
        return response("Experiment has no assignable variant.", 409);
      const variantKey = assignVariant(
          visitorId,
          experiment.key,
          experiment.variants,
        ),
        variant = experiment.variants.find((item) => item.key === variantKey);
      if (!variant)
        return response("Experiment has no assignable variant.", 409);
      await store.record(tenant, {
        type: "exposure",
        experimentId: experiment.id,
        variantId: variant.id,
        visitorId,
      });
      const result = Response.json({
        type: "experiment",
        flagKey: experiment.key,
        variant: variant.key,
        visitorId,
      });
      if (!input.visitorId && !cookieId)
        result.headers.set(
          "set-cookie",
          `flip_vid=${encodeURIComponent(visitorId)}; Max-Age=31536000; Path=/; SameSite=Lax${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`,
        );
      return result;
    }),
    track: protect(async (request, tenant) => {
      const input = parse(trackSchema, await body(request));
      const experiment = await store.experiment(
        tenant,
        input.experimentKey,
        true,
      );
      if (!experiment) return response("Experiment not found.", 404);
      const variant = experiment.variants.find(
        (value) => value.key === input.variantKey,
      );
      if (!variant) return response("Variant not found.", 404);
      if (input.eventName !== experiment.goalEvent)
        return response(
          "Event name does not match this experiment’s goal.",
          400,
        );
      if (
        !(await store.exposed(
          tenant,
          experiment.id,
          variant.id,
          input.visitorId,
        ))
      )
        return response(
          "No matching exposure was found for this visitor.",
          409,
        );
      await store.record(tenant, {
        type: "conversion",
        experimentId: experiment.id,
        variantId: variant.id,
        visitorId: input.visitorId,
        eventName: input.eventName,
        metadata: input.metadata,
      });
      return Response.json({ ok: true });
    }),
  };
}
