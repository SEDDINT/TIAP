import { retrieve } from "./retrieval";
import { loadBibliography, loadTaxonomy } from "./knowledge";
import { validateDraft, type Review } from "./guardrails";
import { makeInstructions, makeAnalysisInput } from "./prompts";
import { CHAT_MODEL, createLocalReview } from "./ollama";

export type AnalysisMode = "guarded" | "baseline";
export type AnalysisResult = Review & {meta: {
  analysis_mode: AnalysisMode;
  model: string;
  retrieved_chunk_ids: string[];
  retrieval_mode: "semantic_hybrid" | "lexical_only";
}};

export async function analyzeDecision(decision: string, mode: AnalysisMode = "guarded",
  options: {allowLexicalOnly?:boolean} = {}): Promise<AnalysisResult> {
  const chunks = await retrieve(decision, {topK:5,maxPerBias:2,
    allowLexicalOnly:options.allowLexicalOnly ?? false});
  const taxonomy = loadTaxonomy();
  const bib = loadBibliography();
  const draft = await createLocalReview(
    makeInstructions(mode === "guarded"),
    makeAnalysisInput(decision, taxonomy, chunks, bib),
  );
  const validated = validateDraft(draft, decision, taxonomy, chunks, bib, mode === "guarded");
  return {...validated, meta: {analysis_mode:mode,model:CHAT_MODEL,
    retrieved_chunk_ids:chunks.map(x=>x.id),
    retrieval_mode:chunks.some(x=>x.vectorScore !== null) ? "semantic_hybrid" : "lexical_only"}};
}
