export type BriefObjective =
  | "amplify_launch"
  | "seasonal_push"
  | "engagement"
  | "awareness";

export type BriefStatus =
  | "draft"
  | "active"
  | "paused"
  | "completed"
  | "cancelled";

export interface Brief {
  id: string;
  title: string;
  objective: BriefObjective;
  description: string;
  targetClusters: string[];
  targetTier: string | null;
  startDate: Date;
  endDate: Date;
  status: BriefStatus;
  budgetPerKoc: number;
  totalBudget: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BriefCreateInput {
  title: string;
  objective: BriefObjective;
  description: string;
  targetClusters: string[];
  targetTier?: string | null;
  startDate: Date;
  endDate: Date;
  budgetPerKoc: number;
  totalBudget: number;
}
