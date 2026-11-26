import type { BiasId, BiasMeta, Reference, RetrievedChunk } from "./types";
import type { Draft } from "./schema";

export type Finding = {
  bias_id: BiasId;
  bias_name: string;
  concern: string;
  evidence_quote: string;
  alternative_explanation: string;
  confidence: "low"|"medium"|"high";
  sources: {id:string; title:string; year:number; url:string}[];
};
export type Review = {
  decision_summary: string;
  status: "identify" | "clarify" | "no clear bias";
  findings: Finding[];
  questions: string[];
  missing_information: string[];
  next_step: string;
  limitations: string;
  validation: { rejected_findings: number; reasons: string[] };
};
function compactWhitespace(s:string): string {return s.replace(/\s+/g, " ").trim().toLowerCase();}
export function evidenceAnchored(decision: string, quote: string): boolean {
  const cleaned = compactWhitespace(quote);
  return cleaned.length >= 8 && compactWhitespace(decision).includes(cleaned);
}

export function validateDraft(
  draft: Draft,
  userDecision: string,
  taxonomy: BiasMeta[],
  chunks: RetrievedChunk[],
  bibliography: Map<string, Reference>,
  guarded = true
): Review {
  const activeIds = new Set(chunks.map(x=>x.biasId));
  const dictionary = new Map(taxonomy.map(b=>[b.id, b]));
  const found = new Set<string>();
  const rejected: string[] = [];
  const findings: Finding[] = [];
  for (const item of draft.findings) {
    const bias = dictionary.get(item.bias_id as BiasId);
    if (!bias) {rejected.push(`Invalid label: ${item.bias_id}`); continue;}
    if (found.has(bias.id)) {rejected.push(`Duplicate label: ${bias.id}`); continue;}
    if (guarded && !activeIds.has(bias.id)) {rejected.push(`Label not supported by retrieved candidate material: ${bias.id}`);continue;}
    if (guarded && !evidenceAnchored(userDecision, item.evidence_quote)) {
      rejected.push(`Evidence quote is not present in user decision: ${bias.id}`);
      continue;
    }
    const sourceIds = [...new Set(item.source_ids)];
    const validSources = sourceIds.filter(id=>bias.reference_ids.includes(id) && bibliography.has(id));
    if (guarded && validSources.length !== sourceIds.length) {
      rejected.push(`Unverified/incorrect source IDs: ${bias.id}`);
      continue;
    }
    if (guarded && validSources.length === 0) {
      rejected.push(`Missing academic source: ${bias.id}`);
      continue;
    }
    findings.push({
      bias_id:bias.id, bias_name:bias.name, concern:item.concern,
      evidence_quote:item.evidence_quote, alternative_explanation:item.alternative_explanation,
      confidence:item.confidence,
      sources:validSources.map(id=>{
        const src=bibliography.get(id)!;
        return {id,title:src.title,year:src.year,url:src.url};
      })
    });
    found.add(bias.id);
    if (findings.length >= 3) break;
  }
  // This is a mechanical grounding check, not independent psychological adjudication.
  // When we have thrown away an asserted finding, abstain rather than silently
  // trusting the rest of the originally unsupported conclusion.
  const status = findings.length ? "identify" :
    (rejected.length || draft.status === "clarify" ? "clarify" : "no clear bias");
  const questions = [...new Set(draft.questions.filter(Boolean))].slice(0, 2);
  if (status === "clarify" && questions.length === 0) {
    questions.push("What evidence supports your reasoning, and what might contradict it?");
  }
  return {
    decision_summary:draft.decision_summary, status, findings,
    questions, missing_information:draft.missing_information.slice(0, 5),
    next_step:draft.next_step, limitations:draft.limitations,
    validation:{ rejected_findings: rejected.length, reasons: rejected }
  };
}
