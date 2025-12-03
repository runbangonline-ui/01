export type AgentId =
  | "default"
  | "product-expert"
  | "devops"
  | "sales"
  | "support"
  | "tech-expert"
  | "seo-writer"
  | "logistics-expert"
  | "devops-assistant";

export interface AgentConfig {
  id: AgentId;
  name: string;
  description: string;
  temperature?: number;
  systemPrompt: string;
}
