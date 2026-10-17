"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { Koc } from "@threadwave/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KocTable } from "@/components/koc/koc-table";

export default function KocListPage() {
  const token = useAuth((s) => s.token);
  const [kocs, setKocs] = useState<Koc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch<{ kocs: Koc[] }>("/koc", {}, token)
      .then((d) => setKocs(d.kocs))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">KOC Network</h1>
        <Link href="/dashboard/koc/new">
          <Button>+ Add KOC</Button>
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Total: {kocs.length}</CardTitle>
        </CardHeader>
        <CardContent>{loading ? <p>Loading...</p> : <KocTable kocs={kocs} />}</CardContent>
      </Card>
    </div>
  );
}
