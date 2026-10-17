export const KOC_TIERS = {
  nano: {
    key: "nano",
    label: "Nano",
    followersMin: 1000,
    followersMax: 10000,
    feePerPost: 25000,
  },
  micro: {
    key: "micro",
    label: "Micro",
    followersMin: 10000,
    followersMax: 50000,
    feePerPost: 50000,
  },
  mid: {
    key: "mid",
    label: "Mid",
    followersMin: 50000,
    followersMax: 200000,
    feePerPost: 100000,
  },
} as const;

export type KocTierKey = keyof typeof KOC_TIERS;
