import { z } from "zod";

// These definitions are shared by the server, the screen and the tests.
export const biasIds = [
  "survivorship-bias",
  "swimmers-body-illusion",
  "sunk-cost-fallacy",
  "contrast-effect",
  "overconfidence-effect",
  "confirmation-bias",
  "planning-fallacy",
  "base-rate-neglect",
] as const;

export const BiasSchema = z.object({
  id: z.enum(biasIds),
  name: z.string().min(1),
  aliases: z.array(z.string()),
  file: z.string().min(1),
  construct_status: z.string().min(1),
  minimum_evidence: z.array(z.string()).min(1),
  do_not_label_when: z.array(z.string()).min(1),
});

export type Bias = z.infer<typeof BiasSchema>;

export const ChunkSchema = z.object({
  id: z.string(),
  biasId: z.enum(biasIds),
  biasName: z.string(),
  section: z.string(),
  text: z.string(),
  searchText: z.string(),
});

export type Chunk = z.infer<typeof ChunkSchema>;

export const IndexSchema = z.object({
  version: z.literal(1),
  model: z.string(),
  knowledgeHash: z.string(),
  createdOn: z.string(),
  chunks: z
    .array(
      ChunkSchema.extend({
        embedding: z.array(z.number().finite()).min(1),
      }),
    )
    .min(1),
});

export type SearchIndex = z.infer<typeof IndexSchema>;
export type SearchResult = Chunk & { score: number };

export const DraftSchema = z.object({
  decision_summary: z.string().min(1),
  status: z.enum(["identify", "clarify", "no clear bias"]),
  findings: z.array(
    z.object({
      bias_id: z.string(),
      concern: z.string().min(1),
      evidence_quote: z.string(),
      alternative_explanation: z.string().min(1),
      confidence: z.enum(["low", "medium", "high"]),
    }),
  ),
  questions: z.array(z.string()),
  missing_information: z.array(z.string()),
  next_step: z.string().min(1),
  limitations: z.string().min(1),
});

export type Draft = z.infer<typeof DraftSchema>;
export type Finding = Draft["findings"][number] & { bias_name: string };

export type Review = Omit<Draft, "findings"> & {
  findings: Finding[];
  validation: { rejected_findings: number; reasons: string[] };
  meta: { model: string; retrieved_chunk_ids: string[] };
};

export type Health = {
  status: "ready" | "not_ready";
  models: { chat: string; embedding: string };
  index: { chunks: number };
  problems: string[];
};
