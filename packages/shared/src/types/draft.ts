export type DraftStatus =
  | "pending_generation"
  | "generated"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "revision_requested"
  | "posted"
  | "failed";

export interface Draft {
  id: string;
  briefId: string;
  kocId: string;
  cluster: string;
  rawDraft: string;
  adaptedDraft: string | null;
  finalDraft: string | null;
  status: DraftStatus;
  rejectionReason: string | null;
  generationError: string | null;
  postedUrl: string | null;
  postedAt: Date | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DraftWithRelations extends Draft {
  brief: {
    id: string;
    title: string;
    objective: string;
  };
  koc: {
    id: string;
    handle: string;
    displayName: string;
    cluster: string;
    tier: string;
  };
}
