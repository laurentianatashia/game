"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ClusterBadge } from "@/components/koc/cluster-badge";

export default function ApprovalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const [draft, setDraft] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [showRevision, setShowRevision] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token || !id) return;
    apiFetch(`/drafts/${id}`, {}, token).then(setDraft);
  }, [token, id]);

  async function approve() {
    if (!token) return;
    setBusy(true);
    try {
      await apiFetch(`/approvals/${id}/approve`, { method: "POST" }, token);
      router.push("/dashboard/approvals");
    } finally {
      setBusy(false);
    }
  }

  async function reject() {
    if (!token || !rejectionReason.trim()) return;
    setBusy(true);
    try {
      await apiFetch(
        `/approvals/${id}/reject`,
        { method: "POST", body: JSON.stringify({ reason: rejectionReason }) },
        token
      );
      router.push("/dashboard/approvals");
    } finally {
      setBusy(false);
    }
  }

  async function requestRevision() {
    if (!token || !revisionNotes.trim()) return;
    setBusy(true);
    try {
      await apiFetch(
        `/approvals/${id}/revision`,
        { method: "POST", body: JSON.stringify({ notes: revisionNotes }) },
        token
      );
      router.push("/dashboard/approvals");
    } finally {
      setBusy(false);
    }
  }

  if (!draft) return <p>Loading...</p>;

  const content = draft.finalDraft || draft.adaptedDraft || draft.rawDraft;

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Review Draft</h1>
        <Badge variant="warning">{draft.status}</Badge>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="font-medium">@{draft.koc.handle}</span>
            <span className="text-sm text-gray-500">{draft.koc.displayName}</span>
            <ClusterBadge cluster={draft.cluster} />
            <Badge variant="secondary">{draft.koc.tier}</Badge>
          </div>
          <p className="text-sm text-gray-600 mt-1">Brief: {draft.brief.title}</p>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 mb-2">Draft:</p>
          <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm">
            {content}
          </div>
          {draft.koc.bio && (
            <p className="text-xs text-gray-500 mt-3">
              KOC bio: <span className="italic">{draft.koc.bio}</span>
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button onClick={approve} disabled={busy}>
          Approve
        </Button>
        <Button variant="outline" onClick={() => setShowRevision(!showRevision)} disabled={busy}>
          Request Revision
        </Button>
        <Button variant="destructive" onClick={() => setShowReject(!showReject)} disabled={busy}>
          Reject
        </Button>
      </div>

      {showRevision && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revision Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Textarea
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="Apa yang perlu direvisi?"
              rows={3}
            />
            <div className="flex gap-2">
              <Button onClick={requestRevision} disabled={!revisionNotes.trim() || busy}>
                Submit Revision
              </Button>
              <Button variant="outline" onClick={() => setShowRevision(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {showReject && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rejection Reason</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Mengapa ditolak?"
              rows={3}
            />
            <div className="flex gap-2">
              <Button variant="destructive" onClick={reject} disabled={!rejectionReason.trim() || busy}>
                Confirm Reject
              </Button>
              <Button variant="outline" onClick={() => setShowReject(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
