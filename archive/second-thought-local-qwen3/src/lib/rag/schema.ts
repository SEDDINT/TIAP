import { z } from "zod";

export const AnalyzeRequestSchema = z.object({
  decision: z.string().trim().min(20).max(8000)
}).strict();
export const RetrieveRequestSchema = z.object({
  query: z.string().trim().min(8).max(8000)
}).strict();

// The generated schema does not infer a label from a freeform name.
// Membership and evidence anchoring are enforced separately after generation.
export const DraftSchema = z.object({
  decision_summary: z.string(),
  status: z.enum(["identify", "clarify", "no clear bias"]),
  findings: z.array(z.object({
    bias_id: z.string(),
    concern: z.string(),
    evidence_quote: z.string(),
    alternative_explanation: z.string(),
    confidence: z.enum(["low", "medium", "high"]),
    source_ids: z.array(z.string())
  })),
  questions: z.array(z.string()),
  missing_information: z.array(z.string()),
  next_step: z.string(),
  limitations: z.string()
});
export type Draft = z.infer<typeof DraftSchema>;
