import test from "node:test";
import assert from "node:assert/strict";
import { FlipClient } from "../src/sdk/client.ts";
test("SDK tracks the named experiment with authenticated keepalive and propagates failures", async () => {
  const originalFetch = globalThis.fetch;
  const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    ),
    locationDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "location",
    );
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { cookie: "" },
  });
  Object.defineProperty(globalThis, "location", {
    configurable: true,
    value: { origin: "https://flip.test", protocol: "https:" },
  });
  const calls: { url: string; init: RequestInit }[] = [];
  let fail = false;
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), init: init! });
    if (fail) return Response.json({ error: "Rejected" }, { status: 401 });
    return String(input).endsWith("decide")
      ? Response.json({ type: "experiment", variant: "variant-a" })
      : Response.json({ ok: true });
  };
  try {
    const client = new FlipClient({ apiKey: "data-fixture" });
    await client.getVariant("checkout");
    await client.getVariant("welcome");
    await client.track("checkout", "purchase");
    const tracking = calls.at(-1)!;
    assert.equal(tracking.init.keepalive, true);
    assert.equal(
      (tracking.init.headers as Record<string, string>).Authorization,
      "Bearer data-fixture",
    );
    assert.equal(
      JSON.parse(tracking.init.body as string).experimentKey,
      "checkout",
    );
    assert.ok(!tracking.url.includes("data-fixture"));
    assert.ok(!(tracking.init.body as string).includes("data-fixture"));
    assert.match(document.cookie, /max-age=31536000/);
    assert.match(document.cookie, /;Secure/);
    await assert.rejects(
      client.track("unassigned", "purchase"),
      /Get a variant/,
    );
    await assert.rejects(
      client.track("checkout", "purchase", { long: "x".repeat(17000) }),
      /16KiB/,
    );
    fail = true;
    await assert.rejects(client.track("checkout", "purchase"), /Rejected/);
    await assert.rejects(client.getVariant("new-experiment"), /Rejected/);
    assert.throws(
      () =>
        new FlipClient({
          apiKey: "x",
          baseUrl: "https://flip.test?key=secret",
        }),
      /plain HTTP/,
    );
  } finally {
    globalThis.fetch = originalFetch;
    if (documentDescriptor)
      Object.defineProperty(globalThis, "document", documentDescriptor);
    else Reflect.deleteProperty(globalThis, "document");
    if (locationDescriptor)
      Object.defineProperty(globalThis, "location", locationDescriptor);
    else Reflect.deleteProperty(globalThis, "location");
  }
});
