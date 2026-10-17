"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { KOC_CLUSTERS, KOC_TIERS } from "@threadwave/shared";

export function KocForm() {
  const token = useAuth((s) => s.token);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    handle: "",
    displayName: "",
    bio: "",
    cluster: "parent_mom",
    tier: "nano",
    followersCount: 1000,
    threadsUrl: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{ id: string }>(
        "/koc",
        { method: "POST", body: JSON.stringify(form) },
        token
      );
      router.push(`/dashboard/koc/${res.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to create KOC");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Handle (lowercase, no @)</label>
        <Input
          required
          value={form.handle}
          onChange={(e) => setForm({ ...form, handle: e.target.value })}
          placeholder="bundarasyaf"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Display Name</label>
        <Input
          required
          value={form.displayName}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          placeholder="Bunda Rasya 💕"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Bio</label>
        <Textarea
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Ibu 2 anak | Suka jajanan sehat | BSD"
          rows={2}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Cluster</label>
          <Select
            value={form.cluster}
            onChange={(e) => setForm({ ...form, cluster: e.target.value })}
          >
            {Object.values(KOC_CLUSTERS).map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tier</label>
          <Select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
            {Object.values(KOC_TIERS).map((t) => (
              <option key={t.key} value={t.key}>
                {t.label} ({t.followersMin}-{t.followersMax})
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Followers</label>
          <Input
            type="number"
            value={form.followersCount}
            onChange={(e) =>
              setForm({ ...form, followersCount: parseInt(e.target.value) || 0 })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Threads URL (opsional)</label>
          <Input
            value={form.threadsUrl}
            onChange={(e) => setForm({ ...form, threadsUrl: e.target.value })}
            placeholder="https://www.threads.net/@bundarasyaf"
          />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create KOC"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
