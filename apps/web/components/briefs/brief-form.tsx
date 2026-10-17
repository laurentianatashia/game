"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { KOC_CLUSTERS } from "@threadwave/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

export function BriefForm() {
  const token = useAuth((s) => s.token);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    objective: "engagement",
    description: "",
    targetClusters: ["parent_mom"] as string[],
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    budgetPerKoc: 25000,
    totalBudget: 2500000,
  });

  function toggleCluster(cluster: string) {
    setForm((f) => ({
      ...f,
      targetClusters: f.targetClusters.includes(cluster)
        ? f.targetClusters.filter((c) => c !== cluster)
        : [...f.targetClusters, cluster],
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (form.targetClusters.length === 0) {
      setError("Pilih minimal 1 cluster");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{ brief: { id: string }; draftsCreated: number }>(
        "/briefs",
        {
          method: "POST",
          body: JSON.stringify({
            ...form,
            startDate: new Date(form.startDate).toISOString(),
            endDate: new Date(form.endDate).toISOString(),
          }),
        },
        token
      );
      router.push(`/dashboard/briefs/${res.brief.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to create brief");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <Input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="POIPOI Nataru Pack Launch"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Objective</label>
        <Select
          value={form.objective}
          onChange={(e) => setForm({ ...form, objective: e.target.value })}
        >
          <option value="amplify_launch">Amplify Launch</option>
          <option value="seasonal_push">Seasonal Push</option>
          <option value="engagement">Engagement</option>
          <option value="awareness">Awareness</option>
        </Select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description / Brief</label>
        <Textarea
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe what KOC should post. Include angle, key messages, hashtags, etc."
          rows={5}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Target Clusters</label>
        <div className="grid grid-cols-2 gap-2">
          {Object.values(KOC_CLUSTERS).map((c) => (
            <label key={c.key} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={form.targetClusters.includes(c.key)}
                onChange={() => toggleCluster(c.key)}
              />
              <span className="text-sm">{c.label}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Start Date</label>
          <Input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Date</label>
          <Input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Budget / KOC (Rp)</label>
          <Input
            type="number"
            value={form.budgetPerKoc}
            onChange={(e) =>
              setForm({ ...form, budgetPerKoc: parseInt(e.target.value) || 0 })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total Budget (Rp)</label>
          <Input
            type="number"
            value={form.totalBudget}
            onChange={(e) => setForm({ ...form, totalBudget: parseInt(e.target.value) || 0 })}
          />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating & Generating Drafts..." : "Create Brief"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
