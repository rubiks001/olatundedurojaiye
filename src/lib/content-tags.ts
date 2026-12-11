/** Client-safe copy of the filter tags (content.ts uses node:fs). */
export const TAGS = [
  { id: "all", label: "All" },
  { id: "hardware", label: "Hardware" },
  { id: "software", label: "Software" },
  { id: "ai", label: "AI" },
  { id: "research", label: "Research" },
  { id: "brand", label: "Brand" },
] as const;
