import { flipHandlers, type FlipStore } from "./service";
import type { Prisma } from "@prisma/client";
async function database() {
  return (await import("./db")).db;
}
const store: FlipStore = {
  keyId: async (key) =>
    (
      await (
        await database()
      ).apiKey.findUnique({ where: { key }, select: { id: true } })
    )?.id ?? null,
  flags: async (tenant) =>
    (await database()).flag.findMany({
      where: { apiKeyId: tenant },
      select: {
        id: true,
        key: true,
        name: true,
        description: true,
        enabled: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  flag: async (tenant, key) =>
    (await database()).flag.findUnique({
      where: { apiKeyId_key: { apiKeyId: tenant, key } },
      select: { key: true, enabled: true },
    }),
  experiments: async (tenant, runningOnly = false) =>
    (await database()).experiment.findMany({
      where: {
        apiKeyId: tenant,
        ...(runningOnly ? { status: "running" } : {}),
      },
      select: {
        id: true,
        key: true,
        name: true,
        status: true,
        goalEvent: true,
        variants: { select: { key: true, name: true, weight: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  experiment: async (tenant, value, byKey = false) =>
    (await database()).experiment.findFirst({
      where: { apiKeyId: tenant, ...(byKey ? { key: value } : { id: value }) },
      include: { variants: { orderBy: { key: "asc" } } },
    }),
  createFlag: async (tenant, input) =>
    (await database()).flag.create({ data: { ...input, apiKeyId: tenant } }),
  patchFlag: async (tenant, id, enabled) => {
    const db = await database();
    const changed = await db.flag.updateMany({
      where: { id, apiKeyId: tenant },
      data: { enabled },
    });
    return changed.count
      ? db.flag.findFirst({ where: { id, apiKeyId: tenant } })
      : null;
  },
  createExperiment: async (tenant, input) => {
    const { variants, ...data } = input;
    return (await database()).experiment.create({
      data: { ...data, apiKeyId: tenant, variants: { create: variants } },
      include: { variants: true },
    });
  },
  patchExperiment: async (tenant, id, status) => {
    const db = await database();
    const changed = await db.experiment.updateMany({
      where: { id, apiKeyId: tenant },
      data: { status },
    });
    return changed.count
      ? db.experiment.findFirst({ where: { id, apiKeyId: tenant } })
      : null;
  },
  events: async (tenant, experimentId) =>
    (await database()).event.findMany({
      where: { apiKeyId: tenant, experimentId },
      select: {
        visitorId: true,
        variantId: true,
        type: true,
        eventName: true,
        createdAt: true,
      },
    }),
  exposed: async (tenant, experimentId, variantId, visitorId) =>
    !!(await (
      await database()
    ).event.findFirst({
      where: {
        apiKeyId: tenant,
        experimentId,
        variantId,
        visitorId,
        type: "exposure",
      },
      select: { id: true },
    })),
  record: async (tenant, input) => {
    await (
      await database()
    ).event.create({
      data: {
        ...input,
        apiKeyId: tenant,
        metadata: input.metadata as Prisma.InputJsonObject | undefined,
      },
    });
  },
};
export const handlers = flipHandlers({
  store,
  managementToken: () => process.env.FLIP_MANAGEMENT_TOKEN,
});
