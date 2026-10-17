"use client";
import Link from "next/link";
import { Koc } from "@threadwave/shared";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClusterBadge } from "./cluster-badge";
import { Badge } from "@/components/ui/badge";

export function KocTable({ kocs }: { kocs: Koc[] }) {
  if (kocs.length === 0) {
    return <p className="text-sm text-gray-500 p-6 text-center">Belum ada KOC. Tambahkan yang pertama.</p>;
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Handle</TableHead>
          <TableHead>Display</TableHead>
          <TableHead>Cluster</TableHead>
          <TableHead>Tier</TableHead>
          <TableHead>Followers</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {kocs.map((k) => (
          <TableRow key={k.id}>
            <TableCell>
              <Link href={`/dashboard/koc/${k.id}`} className="text-brand hover:underline">
                @{k.handle}
              </Link>
            </TableCell>
            <TableCell>{k.displayName}</TableCell>
            <TableCell>
              <ClusterBadge cluster={k.cluster} />
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{k.tier}</Badge>
            </TableCell>
            <TableCell>{k.followersCount.toLocaleString()}</TableCell>
            <TableCell>
              {k.active ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="secondary">Inactive</Badge>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
