export type ComplianceEventType =
  | "auto_post"
  | "manual_post"
  | "auto_reply"
  | "manual_reply"
  | "kill_switch_activated"
  | "settings_changed"
  | "user_login";

export interface ComplianceEvent {
  id: string;
  type: ComplianceEventType;
  actor: string;
  target: string | null;
  payload: Record<string, unknown>;
  createdAt: Date;
}

export interface DisclosureTemplate {
  id: string;
  name: string;
  content: string;
  language: "id" | "en";
}
