type ClientOptions = { apiKey: string; baseUrl?: string };
export class FlipClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly visitorId: string;
  private readonly cache = new Map<string, string>();
  constructor(options: ClientOptions) {
    if (!options.apiKey?.trim())
      throw Error("Flip requires a data-plane API key.");
    this.apiKey = options.apiKey;
    const base = new URL(options.baseUrl || location.origin, location.origin);
    if (
      base.username ||
      base.password ||
      base.search ||
      base.hash ||
      !["https:", "http:"].includes(base.protocol)
    )
      throw Error("Use a plain HTTP(S) service URL.");
    this.baseUrl = base.href.replace(/\/$/, "");
    const match = document.cookie.match(/(?:^|; )flip_vid=([^;]*)/);
    let stored: string | null = null;
    try {
      stored = match ? decodeURIComponent(match[1]) : null;
    } catch {}
    this.visitorId = stored || crypto.randomUUID();
    document.cookie = `flip_vid=${encodeURIComponent(this.visitorId)};max-age=31536000;path=/;SameSite=Lax${location.protocol === "https:" ? ";Secure" : ""}`;
  }
  private async post(path: string, payload: unknown, keepalive = false) {
    const body = JSON.stringify(payload);
    if (new TextEncoder().encode(body).byteLength > 16384)
      throw Error("Flip payload exceeds the16KiB per-request limit.");
    const response = await fetch(`${this.baseUrl}/api/v1/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body,
      keepalive,
      credentials: "omit",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok)
      throw Error(
        typeof data.error === "string"
          ? data.error
          : `Flip request failed (${response.status}).`,
      );
    return data;
  }
  async getVariant(experimentKey: string): Promise<string> {
    const cached = this.cache.get(experimentKey);
    if (cached) return cached;
    const data = await this.post("decide", {
      flagKey: experimentKey,
      visitorId: this.visitorId,
    });
    if (data.type !== "experiment" || typeof data.variant !== "string")
      throw Error("This key is not an experiment.");
    if (data.status && data.status !== "running")
      throw Error("This experiment is not running.");
    this.cache.set(experimentKey, data.variant);
    return data.variant;
  }
  async isEnabled(flagKey: string): Promise<boolean> {
    const data = await this.post("decide", {
      flagKey,
      visitorId: this.visitorId,
    });
    if (data.type !== "flag" || typeof data.enabled !== "boolean")
      throw Error("This key is not a boolean flag.");
    return data.enabled;
  }
  async track(
    experimentKey: string,
    eventName: string,
    metadata?: Record<string, unknown>,
  ): Promise<boolean> {
    if (!eventName?.trim())
      throw Error("Pass both experimentKey and eventName to track.");
    const variantKey = this.cache.get(experimentKey);
    if (!variantKey)
      throw Error(
        "Get a variant for this experiment before tracking its goal.",
      );
    await this.post(
      "track",
      {
        experimentKey,
        variantKey,
        visitorId: this.visitorId,
        eventName,
        metadata,
      },
      true,
    );
    return true;
  }
}
