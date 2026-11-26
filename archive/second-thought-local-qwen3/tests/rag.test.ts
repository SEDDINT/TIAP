import assert from "node:assert/strict";
import test from "node:test";
import { loadBibliography, loadKnowledgeChunks, loadTaxonomy } from "../src/lib/rag/knowledge";
import { createLexicalIndex, lexicalScore } from "../src/lib/rag/retrieval";
import { evidenceAnchored, validateDraft } from "../src/lib/rag/guardrails";
import type { Draft } from "../src/lib/rag/schema";
import type { RetrievedChunk } from "../src/lib/rag/types";

const taxonomy=loadTaxonomy();
const bib=loadBibliography();
function retrievedFor(id:string): RetrievedChunk[] {
  return loadKnowledgeChunks().filter(c=>c.biasId===id).slice(0,2).map(c=>({...c,score:0.8,vectorScore:null}));
}
function draft(fields:Partial<Draft>={}):Draft {
  return {decision_summary:"Product investment review",status:"identify",findings:[],
    questions:[],missing_information:[],next_step:"Evaluate future costs.",limitations:"Illustrative analysis.",...fields};
}

test("knowledge index includes 8 disjoint biases and references",()=>{
  const chunks=loadKnowledgeChunks();
  assert.equal(taxonomy.length,8);
  assert.equal(new Set(chunks.map(c=>c.biasId)).size,8);
  assert.ok(chunks.length>=64);
  assert.ok(chunks.every(c=>c.text.length>10 && c.referenceIds.every(id=>bib.has(id))));
  assert.ok(chunks.every(c=>c.embedText.includes("Minimum evidence") && c.embedText.includes("abstain")));
});

test("evaluation cases never get indexed",()=>{
  const chunks=loadKnowledgeChunks();
  assert.ok(chunks.every(c=>!c.sourceFile.includes("evaluation")));
  assert.ok(chunks.every(c=>!c.embedText.includes("ST-P01")));
});

test("lexical fallback retrieves relevant text",()=>{
  const index=createLexicalIndex();
  const phrase="survivorship bias only successful companies and closed businesses";
  const best=[...index.chunks].sort((a,b)=>lexicalScore(phrase,b)-lexicalScore(phrase,a))[0];
  assert.equal(best.biasId,"survivorship-bias");
});

test("evidence must be exact and from user",()=>{
  const user="We already spent $200,000, so we must continue the project.";
  assert.ok(evidenceAnchored(user,"already spent $200,000"));
  assert.ok(!evidenceAnchored(user,"profit forecasts are excellent"));
  assert.ok(!evidenceAnchored(user,"$200"));
});

test("guardrails reject invented quote and fake citation",()=>{
  const decision="We already spent $200,000, so we must continue the project.";
  const mk=(source_ids:string[],evidence_quote:string):Draft=>draft({findings:[{
    bias_id:"sunk-cost-fallacy",concern:"Possible sunk cost",evidence_quote,
    alternative_explanation:"Expected future profit may justify continuation.",
    confidence:"medium",source_ids
  }]});
  const chunks=retrievedFor("sunk-cost-fallacy");
  const fake=validateDraft(mk(["invented-study"],"already spent $200,000"),decision,taxonomy,chunks,bib);
  assert.equal(fake.findings.length,0); assert.equal(fake.status,"clarify");
  const fabricated=validateDraft(mk(["arkes-blumer-1985"],"We have strong future profits"),decision,taxonomy,chunks,bib);
  assert.equal(fabricated.findings.length,0);
  const valid=validateDraft(mk(["arkes-blumer-1985"],"already spent $200,000"),decision,taxonomy,chunks,bib);
  assert.equal(valid.findings.length,1);assert.equal(valid.findings[0].sources[0].id,"arkes-blumer-1985");
});

test("guardrails never force a label when no bias is given",()=>{
  const review=validateDraft(draft({status:"no clear bias"}),
    "We will use relevant data to decide.",taxonomy,retrievedFor("sunk-cost-fallacy"),bib);
  assert.equal(review.findings.length,0);
  assert.equal(review.status,"no clear bias");
});
