import { computeStats } from "./stats";
export const demoExperiments = [
  {
    id: "checkout-flow",
    key: "checkout-flow",
    name: "A calmer checkout",
    status: "running",
    goalEvent: "purchase",
    description:
      "Compare a focused checkout with the existing flow. Illustrative data, not a live test.",
    variants: [
      {
        key: "control",
        name: "Current checkout",
        weight: 50,
        exposures: 2000,
        conversions: 200,
      },
      {
        key: "variant-a",
        name: "Focused checkout",
        weight: 50,
        exposures: 2000,
        conversions: 250,
      },
    ],
  },
  {
    id: "welcome-message",
    key: "welcome-message",
    name: "A warmer welcome",
    status: "draft",
    goalEvent: "signup",
    description:
      "A second sample shows why early differences are not a decision.",
    variants: [
      {
        key: "control",
        name: "Current welcome",
        weight: 50,
        exposures: 24,
        conversions: 2,
      },
      {
        key: "variant-a",
        name: "Personal welcome",
        weight: 50,
        exposures: 25,
        conversions: 6,
      },
    ],
  },
] as const;
export const demoFlags = [
  {
    key: "guided-checkout",
    name: "Guided checkout",
    description: "A more focused path from basket to confirmation.",
    enabled: true,
  },
  {
    key: "account-shortcuts",
    name: "Account shortcuts",
    description: "Quick access to the places returning visitors use most.",
    enabled: false,
  },
  {
    key: "welcome-panel",
    name: "Welcome panel",
    description: "An introduction with a little more context.",
    enabled: true,
  },
];
export function sampleStats(experiment: (typeof demoExperiments)[number]) {
  return computeStats(experiment.variants.map((value) => ({ ...value })));
}
