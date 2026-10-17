"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClusterBadge } from "@/components/koc/cluster-badge";
import { Badge } from "@/components/ui/badge";

export default function KocDetailPage() {
  const { id } = useParams<{ id: string }>();
  const token = useAuth((s) => s.token);
  const [koc, setKoc] = useState<any>(null);

  useEffect(() => {
    if (!token || !id) return;
    apiFetch(`/koc/${id}`, {}, token).then(setKoc);
  }, [token, id]);

  if (!koc) return <p>Loading...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">@{koc.handle}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{koc.displayName}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-gray-600">{koc.bio}</p>
          <div className="flex gap-2">
            <ClusterBadge cluster={koc.cluster} />
            <Badge variant="secondary">{koc.tier}</Badge>
            <Badge variant="info">{koc.followersCount.toLocaleString()} followers</Badge>
            {koc.active ? <Badge variant="success">Active</Badge> : <Badge>Inactive</Badge>}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Recent Drafts ({koc.drafts?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {koc.drafts?.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada draft.</p>
          ) : (
            <ul className="space-y-2">
              {koc.drafts?.map((d: any) => (
                <li key={d.id} className="border-l-2 border-gray-200 pl-3">
                  <Badge variant={d.status === "approved" ? "success" : d.status === "posted" ? "info" : "secondary"}>
                    {d.status}
                  </Badge>
                  <p className="text-sm mt-1 text-gray-700 line-clamp-2">{d.finalDraft || d.adaptedDraft || d.rawDraft}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
