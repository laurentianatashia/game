import Link from "next/link";
import { Brief } from "@threadwave/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "secondary" | "danger"> = {
  draft: "secondary",
  active: "success",
  paused: "warning",
  completed: "default",
  cancelled: "danger",
};

export function BriefCard({ brief, draftCount }: { brief: Brief; draftCount?: number }) {
  return (
    <Link href={`/dashboard/briefs/${brief.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-base">{brief.title}</CardTitle>
            <Badge variant={STATUS_VARIANT[brief.status] || "secondary"}>{brief.status}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 line-clamp-2 mb-2">{brief.description}</p>
          <div className="flex gap-2 text-xs text-gray-500">
            <span>{brief.objective}</span>
            <span>•</span>
            <span>{brief.targetClusters.length} cluster</span>
            {draftCount !== undefined && (
              <>
                <span>•</span>
                <span>{draftCount} drafts</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
