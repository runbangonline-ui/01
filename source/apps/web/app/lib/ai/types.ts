// apps/web/app/lib/ai/types.ts

export type AgentId =
  | "support"
  | "sales"
  | "assistant"
  | "devops"
  | "product"
  | "operations";

export interface AgentDefinition {
  id: AgentId;
  name: string;
  description?: string;
  prompt?: string;
}
