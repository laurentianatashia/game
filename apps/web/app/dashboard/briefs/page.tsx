"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Brief } from "@threadwave/shared";
import { Button } from "@/components/ui/button";
import { BriefCard } from "@/components/briefs/brief-card";

export default function BriefsListPage() {
  const token = useAuth((s) => s.token);
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ briefs: Brief[] }>("/briefs", {}, token)
      .then((d) => setBriefs(d.briefs))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Briefs</h1>
        <Link href="/dashboard/briefs/new">
          <Button>+ Create Brief</Button>
        </Link>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : briefs.length === 0 ? (
        <p className="text-sm text-gray-500">Belum ada brief. Buat yang pertama.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {briefs.map((b) => (
            <BriefCard key={b.id} brief={b} />
          ))}
        </div>
      )}
    </div>
  );
}
