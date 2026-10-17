import { Badge } from "@/components/ui/badge";
import { KOC_CLUSTERS } from "@threadwave/shared";

const VARIANT_MAP: Record<string, "default" | "secondary" | "info" | "success" | "warning" | "purple"> = {
  parent_mom: "purple",
  parent_dad: "info",
  foodie: "warning",
  gen_z: "success",
  working_mom: "default",
  community_mod: "secondary",
};

export function ClusterBadge({ cluster }: { cluster: string }) {
  const c = KOC_CLUSTERS[cluster as keyof typeof KOC_CLUSTERS];
  return <Badge variant={VARIANT_MAP[cluster] || "default"}>{c?.label || cluster}</Badge>;
}
