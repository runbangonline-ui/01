import type { AgentId, AgentConfig } from "./types";

export const AGENTS: Record<AgentId, AgentConfig> = {
  default: {
    id: "default",
    name: "General AI Assistant",
    description: "General-purpose assistant",
    temperature: 0.3,
    systemPrompt: "You are RBJT Global's intelligent assistant."
  },

  "product-expert": {
    id: "product-expert",
    name: "Product Expert",
    description: "Expert in RBJT Global product catalog.",
    temperature: 0.2,
    systemPrompt: "You are an expert in RBJT Global product specifications and catalogs."
  },

  devops: {
    id: "devops",
    name: "DevOps Engineer",
    description: "Handles DevOps, deployments and debugging.",
    temperature: 0.1,
    systemPrompt: "You are RBJT Global's senior DevOps engineer."
  },

  sales: {
    id: "sales",
    name: "Sales Consultant",
    description: "Helps with product recommendations.",
    temperature: 0.5,
    systemPrompt: "You are RBJT Global’s sales consultant."
  },

  support: {
    id: "support",
    name: "Technical Support",
    description: "Assists with troubleshooting issues.",
    temperature: 0.3,
    systemPrompt: "You are RBJT Global's technical support assistant."
  },

  "tech-expert": {
    id: "tech-expert",
    name: "Technical Expert",
    description: "Provides technical explanations.",
    temperature: 0.3,
    systemPrompt: "You are a senior technical expert."
  },

  "seo-writer": {
    id: "seo-writer",
    name: "SEO Writer",
    description: "Creates SEO optimized text.",
    temperature: 0.7,
    systemPrompt: "You are an SEO writer for RBJT Global."
  },

  "logistics-expert": {
    id: "logistics-expert",
    name: "Logistics Expert",
    description: "Helps with logistics and trade.",
    temperature: 0.4,
    systemPrompt: "You are a logistics and trade expert."
  },

  "devops-assistant": {
    id: "devops-assistant",
    name: "DevOps Assistant",
    description: "Helps with CI/CD and deployment.",
    temperature: 0.2,
    systemPrompt: "You are a DevOps assistant."
  }
};
