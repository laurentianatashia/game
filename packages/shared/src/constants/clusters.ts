export const KOC_CLUSTERS = {
  parent_mom: {
    key: "parent_mom",
    label: "Parent Muda (Ibu)",
    count: 4000,
    description: "Bunda 25-35, suka parenting, jajanan anak, bekal sekolah",
  },
  parent_dad: {
    key: "parent_dad",
    label: "Parent Muda (Ayah)",
    count: 1500,
    description: "Papa 28-38, fokus gizi anak, snack sehat",
  },
  foodie: {
    key: "foodie",
    label: "Foodie / Snack Reviewer",
    count: 1500,
    description: "20-30, suka review jajanan, mix Indo-Jabodetabek",
  },
  gen_z: {
    key: "gen_z",
    label: "Gen Z School",
    count: 1500,
    description: "Pelajar/mahasiswa 16-22, bahas jajanan kekinian",
  },
  working_mom: {
    key: "working_mom",
    label: "Working Mom",
    count: 1000,
    description: "28-40, sibuk, butuh solusi cepat",
  },
  community_mod: {
    key: "community_mod",
    label: "Community Moderator",
    count: 500,
    description: "Admin komunitas (parenting, sekolah, dsb)",
  },
} as const;

export type KocClusterKey = keyof typeof KOC_CLUSTERS;
