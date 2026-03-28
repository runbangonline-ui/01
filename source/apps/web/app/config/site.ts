export const siteConfig = {
  companyName: "ZZJT",
  domain: "https://zzjt.net",
  websiteLabel: "www.zzjt.net",
  whatsappNumber: "+852 69501869",
  whatsappUrl: "https://wa.me/85269501869",
  email: "zzjt168@gmail.com",
  businessHours: "Mon - Sat, 09:00 - 18:00 (UTC+8)",
  primaryTitle: "ZZJT | Reliable B2B Supply Chain & Custom Manufacturing Solutions",
  primaryDescription:
    "ZZJT provides reliable B2B supply chain support, custom manufacturing coordination, and fast-response export services for global buyers.",
};

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/products", label: "Products & Solutions" },
  { href: "/why-us", label: "Why Us" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
] as const;

export const productCategories = [
  {
    name: "Industrial Components",
    summary:
      "Sourcing and integration support for core industrial parts used in production, assembly, and maintenance workflows.",
  },
  {
    name: "Electrical / Connector Products",
    summary:
      "Connector and electrical product matching for stable compatibility, quality consistency, and export readiness.",
  },
  {
    name: "Custom Parts",
    summary:
      "Flexible custom part coordination based on drawings, samples, and target application scenarios.",
  },
  {
    name: "OEM / ODM Projects",
    summary:
      "End-to-end OEM/ODM project collaboration from requirement clarification to production follow-up.",
  },
  {
    name: "Trading Services",
    summary:
      "Professional B2B trading support for quote consolidation, order handling, and shipment document preparation.",
  },
  {
    name: "Supply Chain Support",
    summary:
      "Supplier coordination and delivery planning to maintain stable fulfillment for recurring and long-term orders.",
  },
] as const;
