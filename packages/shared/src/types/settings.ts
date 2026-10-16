export interface BrandSettings {
  brandName: string;
  threadsHandle: string;
  toneOfVoice: string;
  disclosureTag: string;
  bannedKeywords: string[];
  rateLimits: {
    maxPostsPerKocPerDay: number;
    minJitterSeconds: number;
    maxJitterSeconds: number;
  };
}

export const DEFAULT_BRAND_SETTINGS: BrandSettings = {
  brandName: "POIPOI",
  threadsHandle: "@poipoi.id",
  toneOfVoice: "Playful untuk anak, edukatif untuk orang tua. Hybrid.",
  disclosureTag: "#ad #sponsored",
  bannedKeywords: ["palsu", "bohong", "garansi 100% sembuh"],
  rateLimits: {
    maxPostsPerKocPerDay: 50,
    minJitterSeconds: 300,
    maxJitterSeconds: 2700,
  },
};
