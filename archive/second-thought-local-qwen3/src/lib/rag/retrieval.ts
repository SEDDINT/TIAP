import fs from "node:fs";
import path from "node:path";
import { embedOne, EMBEDDING_MODEL, cosineNormalized, normalize } from "./embeddings";
import { knowledgeFingerprint, loadKnowledgeChunks, loadTaxonomy } from "./knowledge";
import type { IndexedChunk, RetrievedChunk, StoredIndex } from "./types";

const indexPath = path.join(process.cwd(), "data", "rag-index.json");
// Exact match is useful for aliases, but the candidate list is NOT a decision label.
const aliasMap = new Map(loadTaxonomy().map(b => [b.id, b]));
const stopWords = new Set(["the","and","that","this","with","have","would","will","from","into","because","there","their","they","them","about","what","when","then","were","been","which","should","just","also","your","over","only","many","after","before","some","ours","each","most","for","are","not","but","was","our","you","its","too","can","had","has","did","does","all","any","who","how","why","use"]);
function tokens(s: string): string[] {
  return (s.toLowerCase().match(/[a-z][a-z0-9'-]{2,}/g) || []).filter(w => !stopWords.has(w));
}
export function lexicalScore(query: string, chunk: IndexedChunk): number {
  const qt = [...new Set(tokens(query))];
  if (!qt.length) return 0;
  const ct = new Set(tokens(`${chunk.biasName} ${chunk.section} ${chunk.text}`));
  let matches = qt.filter(t => ct.has(t)).length;
  const bias = aliasMap.get(chunk.biasId);
  const lower = query.toLowerCase();
  if (bias?.aliases.some(a => lower.includes(a.toLowerCase())) || lower.includes(chunk.biasName.toLowerCase())) {
    matches += 1.5;
  }
  return Math.min(1, matches / (qt.length + 1));
}

export function loadIndex(): StoredIndex {
  if (!fs.existsSync(indexPath)) {
    throw new Error("RAG index missing. Run `npm run index` (embeddings) or `npm run index:lexical` (offline fallback).");
  }
  const index = JSON.parse(fs.readFileSync(indexPath, "utf8")) as StoredIndex;
  if (index.schemaVersion !== 1 || !Array.isArray(index.chunks)) throw new Error("Invalid RAG index");
  if (index.knowledgeHash !== knowledgeFingerprint()) throw new Error("Stale index: knowledge files changed; re-run indexing");
  if (index.embeddingModel && index.embeddingModel !== EMBEDDING_MODEL) {
    throw new Error(`Index uses ${index.embeddingModel}; expected ${EMBEDDING_MODEL}. Re-index.`);
  }
  if (index.dimension && index.chunks.some(x => x.embedding.length !== index.dimension)) {
    throw new Error("Index contains inconsistent vector dimensions");
  }
  return index;
}
export type RetrievalOptions = { topK?: number; maxPerBias?: number; allowLexicalOnly?: boolean };
export async function retrieve(query: string, options: RetrievalOptions = {}): Promise<RetrievedChunk[]> {
  const index = loadIndex();
  const topK = options.topK ?? 10;
  const maxPerBias = options.maxPerBias ?? 3;
  if (index.embeddingModel === null && !options.allowLexicalOnly) {
    throw new Error("Index is lexical-only. Run `npm run index` after pulling embeddinggemma:300m for semantic vector RAG.");
  }
  const queryVector = index.embeddingModel ? normalize(await embedOne(query)) : null;
  const ranked = index.chunks.map(chunk => {
    const vectorScore = queryVector ? cosineNormalized(queryVector, chunk.embedding) : null;
    const lexical = lexicalScore(query, chunk);
    // Cosine may be negative. Shift to [0,1] before mixing scores.
    const semantic = vectorScore === null ? 0 : (vectorScore + 1) / 2;
    const score = queryVector ? 0.8 * semantic + 0.2 * lexical : lexical;
    const {embedding:_embedding, ...publicChunk} = chunk;
    return {...publicChunk, score, vectorScore};
  }).sort((a, b) => b.score - a.score);
  const counts = new Map<string, number>();
  const selected: RetrievedChunk[] = [];
  for (const chunk of ranked) {
    if ((counts.get(chunk.biasId) ?? 0) >= maxPerBias) continue;
    counts.set(chunk.biasId, (counts.get(chunk.biasId) ?? 0) + 1);
    selected.push(chunk);
    if (selected.length >= topK) break;
  }
  return selected;
}
export function createLexicalIndex(): StoredIndex {
  return {schemaVersion:1, embeddingModel:null, dimension:null,
    createdOn:new Date().toISOString(), knowledgeHash:knowledgeFingerprint(),
    chunks:loadKnowledgeChunks().map(x => ({...x, embedding:[]}))};
}
