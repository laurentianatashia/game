"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClusterBadge } from "@/components/koc/cluster-badge";

export default function ApprovalsPage() {
  const token = useAuth((s) => s.token);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!token) return;
    apiFetch<{ drafts: any[] }>("/approvals/queue", {}, token)
      .then((d) => setDrafts(d.drafts))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = filter
    ? drafts.filter((d) => d.cluster === filter)
    : drafts;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Approval Queue</h1>
      <div className="mb-4 flex gap-2 items-center">
        <span className="text-sm text-gray-600">Filter:</span>
        <button
          onClick={() => setFilter("")}
          className={`text-xs px-3 py-1 rounded ${!filter ? "bg-brand text-white" : "bg-gray-100"}`}
        >
          All
        </button>
        {["parent_mom", "foodie", "gen_z"].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`text-xs px-3 py-1 rounded ${
              filter === c ? "bg-brand text-white" : "bg-gray-100"
            }`}
          >
            {c}
          </button>
        ))}
        <span className="text-xs text-gray-500 ml-auto">
          {filtered.length} pending
        </span>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pending Review</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-gray-500">Tidak ada draft pending. Bagus! 🎉</p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((d) => (
                <li key={d.id} className="border rounded-lg p-3 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">@{d.koc.handle}</span>
                      <span className="text-xs text-gray-500">{d.koc.displayName}</span>
                      <ClusterBadge cluster={d.cluster} />
                      <Badge variant="secondary" className="text-xs">
                        {d.koc.tier}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(d.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                    {d.finalDraft || d.adaptedDraft || d.rawDraft}
                  </p>
                  <Link
                    href={`/dashboard/approvals/${d.id}`}
                    className="text-xs text-brand hover:underline"
                  >
                    Review →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
