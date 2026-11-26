export type BiasId =
  | "survivorship-bias" | "swimmers-body-illusion" | "sunk-cost-fallacy"
  | "contrast-effect" | "overconfidence-effect" | "confirmation-bias"
  | "planning-fallacy" | "base-rate-neglect";

export type BiasMeta = {
  id: BiasId;
  name: string;
  aliases: string[];
  reference_ids: string[];
  related_biases: BiasId[];
  construct_status: string;
  minimum_evidence: string[];
  do_not_label_when: string[];
  file: string;
};
export type Reference = {
  id: string;
  title: string;
  authors: string[];
  year: number;
  url: string;
  verification: { claim_support: string; limits: string; access_level: string };
};
export type KnowledgeChunk = {
  id: string;
  biasId: BiasId;
  biasName: string;
  section: string;
  text: string;
  embedText: string;
  sourceFile: string;
  referenceIds: string[];
  scientificStatus: string;
};
export type IndexedChunk = KnowledgeChunk & { embedding: number[] };
export type StoredIndex = {
  schemaVersion: 1;
  embeddingModel: string | null;
  dimension: number | null;
  createdOn: string;
  knowledgeHash: string;
  chunks: IndexedChunk[];
};
export type RetrievedChunk = KnowledgeChunk & { score: number; vectorScore: number | null };
