export type KocCluster =
  | "parent_mom"
  | "parent_dad"
  | "foodie"
  | "gen_z"
  | "working_mom"
  | "community_mod";

export type KocTier = "nano" | "micro" | "mid";

export interface Koc {
  id: string;
  handle: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  cluster: KocCluster;
  tier: KocTier;
  followersCount: number;
  threadsUrl: string | null;
  verified: boolean;
  active: boolean;
  rating: number;
  approvedPosts: number;
  joinedAt: Date;
  lastActiveAt: Date | null;
}

export interface KocCreateInput {
  handle: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  cluster: KocCluster;
  tier?: KocTier;
  followersCount?: number;
  threadsUrl?: string;
  kycData?: Record<string, unknown>;
}
