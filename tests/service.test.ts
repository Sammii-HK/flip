import test from "node:test";
import assert from "node:assert/strict";
import {
  flipHandlers,
  type FlipStore,
  type Experiment,
} from "../src/lib/service.ts";
const experiment: Experiment = {
  id: "owned",
  key: "checkout",
  name: "Checkout",
  goalEvent: "purchase",
  status: "running",
  variants: [
    { id: "c", key: "control", name: "Control", weight: 50 },
    { id: "a", key: "variant-a", name: "A", weight: 50 },
  ],
};
function fixture(token: string | undefined = "operator-fixture") {
  const calls: unknown[][] = [];
  let exposed = true;
  const store: FlipStore = {
    keyId: async (key) => {
      calls.push(["key", key]);
      return key === "data-fixture"
        ? "tenant-a"
        : key === "other-fixture"
          ? "tenant-b"
          : null;
    },
    flags: async (tenant) => {
      calls.push(["flags", tenant]);
      return [];
    },
    flag: async (tenant, key) => {
      calls.push(["flag", tenant, key]);
      return null;
    },
    experiments: async (tenant) => {
      calls.push(["experiments", tenant]);
      return [];
    },
    experiment: async (tenant, id) => {
      calls.push(["experiment", tenant, id]);
      return tenant === "tenant-a" && ["owned", "checkout"].includes(id)
        ? experiment
        : null;
    },
    createFlag: async (tenant, input) => {
      calls.push(["createFlag", tenant, input]);
      return input;
    },
    patchFlag: async (tenant, id) => {
      calls.push(["patchFlag", tenant, id]);
      return null;
    },
    createExperiment: async (tenant, input) => {
      calls.push(["createExperiment", tenant, input]);
      return input;
    },
    patchExperiment: async (tenant, id) => {
      calls.push(["patchExperiment", tenant, id]);
      return null;
    },
    events: async (tenant, id) => {
      calls.push(["events", tenant, id]);
      return [];
    },
    exposed: async (...args) => {
      calls.push(["exposed", ...args]);
      return exposed;
    },
    record: async (...args) => {
      calls.push(["record", ...args]);
    },
  };
  return {
    calls,
    handlers: flipHandlers({ store, managementToken: () => token }),
    setExposed: (value: boolean) => {
      exposed = value;
    },
  };
}
function request(
  body?: unknown,
  management = true,
  key = "data-fixture",
  token = "operator-fixture",
) {
  return new Request("https://flip.test/api/fixture", {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${management ? token : key}`,
      ...(management ? { "X-Flip-Tenant-Key": key } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
test("management default denies before tenant lookup and data-plane keys cannot administer", async () => {
  const missing = fixture("");
  assert.equal((await missing.handlers.listExperiments(request())).status, 503);
  assert.deepEqual(missing.calls, []);
  const configured = fixture();
  assert.equal(
    (
      await configured.handlers.listExperiments(
        request(undefined, true, "data-fixture", "data-fixture"),
      )
    ).status,
    401,
  );
  assert.deepEqual(configured.calls, []);
  assert.equal(
    (
      await configured.handlers.listExperiments(
        new Request("https://flip.test"),
      )
    ).status,
    401,
  );
});
test("all management operations retain tenant identity and refuse foreign IDs", async () => {
  const { handlers, calls } = fixture();
  await handlers.listExperiments(request());
  await handlers.listFlags(request());
  assert.equal(
    (
      await handlers.patchExperiment(
        request({ id: "foreign", status: "running" }),
      )
    ).status,
    404,
  );
  assert.equal(
    (await handlers.patchFlag(request({ id: "foreign", enabled: true })))
      .status,
    404,
  );
  assert.equal(
    (await handlers.stats(request(undefined, true, "other-fixture"), "owned"))
      .status,
    404,
  );
  assert.equal((await handlers.stats(request(), "owned")).status, 200);
  for (const call of calls.filter((value) => value[0] !== "key"))
    assert.ok(["tenant-a", "tenant-b"].includes(call[1] as string));
  assert.deepEqual(
    calls.find((value) => value[0] === "events"),
    ["events", "tenant-a", "owned"],
  );
});
test("management validates statuses and variants; key administration never creates or reveals keys", async () => {
  const { handlers, calls } = fixture();
  assert.equal(
    (
      await handlers.patchExperiment(
        request({ id: "owned", status: "made-up" }),
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await handlers.createExperiment(
        request({
          key: "new",
          name: "New",
          goalEvent: "purchase",
          apiKeyId: "attacker",
          variants: [
            { key: "a", name: "A", weight: 50 },
            { key: "a", name: "A", weight: 50 },
          ],
        }),
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await handlers.createFlag(
        request({ key: "new", name: "New", apiKeyId: "attacker" }),
      )
    ).status,
    201,
  );
  assert.equal(
    calls.find((value) => value[0] === "createFlag")?.[1],
    "tenant-a",
  );
  const unavailable = await handlers.keys(request());
  assert.equal(unavailable.status, 501);
  assert.ok(!(await unavailable.text()).includes("data-fixture"));
});
test("data endpoints require bearer authorisation and never accept body/query keys", async () => {
  const { handlers, calls } = fixture();
  for (const response of [
    await handlers.bootstrap(
      new Request("https://flip.test?apiKey=data-fixture"),
    ),
    await handlers.track(
      new Request("https://flip.test", {
        method: "POST",
        body: JSON.stringify({ apiKey: "data-fixture" }),
      }),
    ),
    await handlers.decide(
      new Request("https://flip.test", { method: "POST", body: "{}" }),
    ),
  ])
    assert.equal(response.status, 401);
  assert.deepEqual(calls, []);
});
test("tracking requires owned experiment, matching goal and recorded exposure", async () => {
  const { handlers, calls, setExposed } = fixture();
  const input = {
    experimentKey: "checkout",
    visitorId: "visitor",
    variantKey: "control",
    eventName: "purchase",
  };
  assert.equal(
    (await handlers.track(request(input, false, "other-fixture"))).status,
    404,
  );
  assert.equal(
    (await handlers.track(request({ ...input, eventName: "signup" }, false)))
      .status,
    400,
  );
  setExposed(false);
  assert.equal((await handlers.track(request(input, false))).status, 409);
  assert.ok(!calls.some((value) => value[0] === "record"));
  setExposed(true);
  assert.equal((await handlers.track(request(input, false))).status, 200);
  assert.equal(calls.find((value) => value[0] === "record")?.[1], "tenant-a");
});
test("decide persists an owned exposure before responding and preserves one-year visitor cookie", async () => {
  const { handlers, calls } = fixture();
  const response = await handlers.decide(
    request({ flagKey: "checkout" }, false),
  );
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie")!, /Max-Age=31536000/);
  assert.match(response.headers.get("set-cookie")!, /SameSite=Lax; Secure/);
  const record = calls.find((value) => value[0] === "record");
  assert.equal(record?.[1], "tenant-a");
  assert.equal((record?.[2] as { experimentId: string }).experimentId, "owned");
});
