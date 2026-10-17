"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClusterBadge } from "@/components/koc/cluster-badge";

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "secondary" | "danger"> = {
  draft: "secondary",
  active: "success",
  paused: "warning",
  completed: "default",
  cancelled: "danger",
};

export default function BriefDetailPage() {
  const { id } = useParams<{ id: string }>();
  const token = useAuth((s) => s.token);
  const [brief, setBrief] = useState<any>(null);

  useEffect(() => {
    if (!token || !id) return;
    apiFetch(`/briefs/${id}`, {}, token).then(setBrief);
  }, [token, id]);

  if (!brief) return <p>Loading...</p>;

  const draftsByStatus = (brief.drafts || []).reduce((acc: any, d: any) => {
    acc[d.status] = (acc[d.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">{brief.title}</h1>
          <p className="text-sm text-gray-600 mt-1">{brief.description}</p>
        </div>
        <Badge variant={STATUS_VARIANT[brief.status]}>{brief.status}</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Total Drafts</p>
            <p className="text-2xl font-bold">{brief.drafts?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Pending Approval</p>
            <p className="text-2xl font-bold text-yellow-600">
              {draftsByStatus.pending_approval || 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Approved</p>
            <p className="text-2xl font-bold text-green-600">{draftsByStatus.approved || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-500">Posted</p>
            <p className="text-2xl font-bold text-brand">{draftsByStatus.posted || 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Drafts ({brief.drafts?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {(brief.drafts || []).length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada draft. Tunggu AI selesai generate.</p>
          ) : (
            <ul className="space-y-3">
              {brief.drafts.map((d: any) => (
                <li key={d.id} className="border-l-2 border-gray-200 pl-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">@{d.koc.handle}</span>
                    <ClusterBadge cluster={d.cluster} />
                    <Badge variant="secondary" className="text-xs">
                      {d.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-3">
                    {d.finalDraft || d.adaptedDraft || d.rawDraft || "(generating...)"}
                  </p>
                  {d.status === "pending_approval" && (
                    <a
                      href={`/dashboard/approvals/${d.id}`}
                      className="text-xs text-brand hover:underline mt-1 inline-block"
                    >
                      Review →
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
