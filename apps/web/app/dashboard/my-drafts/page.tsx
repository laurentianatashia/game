"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function MyDraftsPage() {
  const token = useAuth((s) => s.token);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ drafts: any[] }>("/drafts?status=approved", {}, token)
      .then((d) => setDrafts(d.drafts))
      .finally(() => setLoading(false));
  }, [token]);

  function copyText(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function markPosted(id: string) {
    if (!token) return;
    const url = prompt("Paste URL Threads Anda setelah posting:");
    if (!url) return;
    try {
      await apiFetch(`/drafts/${id}/posted`, { method: "POST", body: JSON.stringify({ postedUrl: url }) }, token);
      setDrafts(drafts.filter((d) => d.id !== id));
      alert("Posted! Marked as done.");
    } catch (err: any) {
      alert("Failed: " + err.message);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Approved Drafts</h1>
      <p className="text-sm text-gray-600 mb-6">
        Copy-paste draft ini ke Threads, lalu klik "Mark as Posted" dan paste URL postingan Anda.
      </p>
      {loading ? (
        <p>Loading...</p>
      ) : drafts.length === 0 ? (
        <p className="text-sm text-gray-500">Belum ada draft yang di-approve.</p>
      ) : (
        <div className="space-y-4">
          {drafts.map((d) => {
            const text = d.finalDraft || d.adaptedDraft || d.rawDraft;
            return (
              <Card key={d.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base">@{d.koc.handle} — {d.brief.title}</CardTitle>
                    <Badge variant="success">Approved</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="bg-gray-50 p-3 rounded text-sm whitespace-pre-wrap">{text}</div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => copyText(text, d.id)}>
                      {copiedId === d.id ? "✓ Copied!" : "Copy Text"}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => markPosted(d.id)}>
                      Mark as Posted
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
