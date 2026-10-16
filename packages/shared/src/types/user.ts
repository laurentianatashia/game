export type UserRole = "admin" | "brand_manager" | "reviewer" | "viewer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  lastLoginAt: Date | null;
  active: boolean;
}

export interface Session {
  userId: string;
  token: string;
  expiresAt: Date;
}
