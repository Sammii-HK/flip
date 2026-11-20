export const STATS_POLICY = {
  minimumVisitorsPerVariant: 100,
  minimumConversionsAndNonConversions: 10,
  familyAlpha: 0.05,
  comparisons:
    "Each treatment versus the first (alphabetically ordered) control, Bonferroni adjusted",
  decision:
    "Exploratory only. No automatic winner; no sequential monitoring or power guarantee.",
} as const;
// Two-proportion z-test for A/B testing
export interface VariantStats {
  key: string;
  name: string;
  exposures: number;
  conversions: number;
  rate: number;
  lift: number | null;
  liftPercent: number | null;
  confidence: number | null;
  pValue: number | null;
  adjustedPValue: number | null;
  sampleReady: boolean;
  significant: boolean;
  confidenceInterval: [number, number];
}

export interface ExperimentStats {
  variants: VariantStats[];
  totalExposures: number;
  totalConversions: number;
  hasWinner: boolean;
  winnerKey: string | null;
  policy: typeof STATS_POLICY;
}

// Standard normal CDF approximation (Abramowitz & Stegun)
function normalCdf(z: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = z < 0 ? -1 : 1;
  z = Math.abs(z) / Math.SQRT2;

  const t = 1.0 / (1.0 + p * z);
  const y =
    1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-z * z);

  return 0.5 * (1.0 + sign * y);
}

function zTest(
  conversionsA: number,
  exposuresA: number,
  conversionsB: number,
  exposuresB: number,
): { zScore: number; pValue: number; confidence: number } {
  const pA = exposuresA > 0 ? conversionsA / exposuresA : 0;
  const pB = exposuresB > 0 ? conversionsB / exposuresB : 0;
  const pPooled =
    exposuresA + exposuresB > 0
      ? (conversionsA + conversionsB) / (exposuresA + exposuresB)
      : 0;

  const se = Math.sqrt(
    pPooled * (1 - pPooled) * (1 / (exposuresA || 1) + 1 / (exposuresB || 1)),
  );

  if (se === 0) return { zScore: 0, pValue: 1, confidence: 0 };

  const zScore = (pB - pA) / se;
  const pValue = 2 * (1 - normalCdf(Math.abs(zScore)));
  const confidence = (1 - pValue) * 100;

  return { zScore, pValue, confidence };
}

function wilsonInterval(
  conversions: number,
  exposures: number,
  z: number = 1.96,
): [number, number] {
  if (exposures === 0) return [0, 1];
  const p = conversions / exposures;
  const n = exposures;
  const denominator = 1 + (z * z) / n;
  const centre = p + (z * z) / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n);

  return [
    Math.max(0, (centre - margin) / denominator),
    Math.min(1, (centre + margin) / denominator),
  ];
}

export function computeStats(
  variants: {
    key: string;
    name: string;
    exposures: number;
    conversions: number;
  }[],
): ExperimentStats {
  for (const variant of variants)
    if (
      !Number.isSafeInteger(variant.exposures) ||
      !Number.isSafeInteger(variant.conversions) ||
      variant.exposures < 0 ||
      variant.conversions < 0 ||
      variant.conversions > variant.exposures
    )
      throw Error(
        "Counts must be unique visitor outcomes within exposed visitors.",
      );
  if (new Set(variants.map((value) => value.key)).size !== variants.length)
    throw Error("Variant keys must be distinct.");
  const control = variants[0];
  const ready = (value: { exposures: number; conversions: number }) =>
    value.exposures >= STATS_POLICY.minimumVisitorsPerVariant &&
    value.conversions >= STATS_POLICY.minimumConversionsAndNonConversions &&
    value.exposures - value.conversions >=
      STATS_POLICY.minimumConversionsAndNonConversions;
  const controlRate = control?.exposures
    ? control.conversions / control.exposures
    : 0;
  const comparisons = Math.max(1, variants.length - 1);
  const computed = variants.map((variant, index): VariantStats => {
    const rate = variant.exposures
      ? variant.conversions / variant.exposures
      : 0;
    const sampleReady = ready(variant) && !!control && ready(control);
    const base = {
      ...variant,
      rate,
      sampleReady,
      confidenceInterval: wilsonInterval(
        variant.conversions,
        variant.exposures,
      ),
    };
    if (index === 0)
      return {
        ...base,
        lift: null,
        liftPercent: null,
        confidence: null,
        pValue: null,
        adjustedPValue: null,
        significant: false,
      };
    const lift = rate - controlRate;
    const pValue = sampleReady
      ? Math.min(
          1,
          Math.max(
            0,
            zTest(
              control.conversions,
              control.exposures,
              variant.conversions,
              variant.exposures,
            ).pValue,
          ),
        )
      : null;
    const adjustedPValue =
      pValue === null ? null : Math.min(1, pValue * comparisons);
    return {
      ...base,
      lift,
      liftPercent: controlRate > 0 ? (lift / controlRate) * 100 : null,
      confidence: null,
      pValue,
      adjustedPValue,
      significant:
        adjustedPValue !== null && adjustedPValue < STATS_POLICY.familyAlpha,
    };
  });
  return {
    variants: computed,
    totalExposures: variants.reduce((sum, value) => sum + value.exposures, 0),
    totalConversions: variants.reduce(
      (sum, value) => sum + value.conversions,
      0,
    ),
    hasWinner: false,
    winnerKey: null,
    policy: STATS_POLICY,
  };
}

export interface OutcomeEvent {
  visitorId: string;
  variantId: string;
  type: string;
  eventName: string | null;
  createdAt: Date;
}
export function visitorOutcomes(
  variants: { id: string; key: string; name: string }[],
  events: OutcomeEvent[],
  goalEvent: string,
) {
  const ids = new Set(variants.map((value) => value.id));
  const exposures = new Map<string, Map<string, number>>();
  for (const event of events) {
    if (event.type !== "exposure" || !ids.has(event.variantId)) continue;
    const visitor = exposures.get(event.visitorId) ?? new Map<string, number>();
    visitor.set(
      event.variantId,
      Math.min(
        visitor.get(event.variantId) ?? Infinity,
        event.createdAt.getTime(),
      ),
    );
    exposures.set(event.visitorId, visitor);
  }
  const conflicted = new Set(
    [...exposures]
      .filter(([, assignments]) => assignments.size !== 1)
      .map(([visitor]) => visitor),
  );
  const conversions = new Map<string, Set<string>>();
  for (const event of events) {
    if (
      event.type !== "conversion" ||
      event.eventName !== goalEvent ||
      conflicted.has(event.visitorId)
    )
      continue;
    const exposure = exposures.get(event.visitorId)?.get(event.variantId);
    if (exposure === undefined || event.createdAt.getTime() < exposure)
      continue;
    const converted = conversions.get(event.variantId) ?? new Set<string>();
    converted.add(event.visitorId);
    conversions.set(event.variantId, converted);
  }
  return {
    excludedVisitors: conflicted.size,
    variants: variants.map((variant) => ({
      ...variant,
      exposures: [...exposures].filter(
        ([visitor, assigned]) =>
          !conflicted.has(visitor) && assigned.has(variant.id),
      ).length,
      conversions: conversions.get(variant.id)?.size ?? 0,
    })),
  };
}
