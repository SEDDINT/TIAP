import fs from "node:fs";
import path from "node:path";
import { knowledgeHash, loadBiases } from "./knowledge";
import { createEmbeddings, embeddingModel } from "./ollama";
import {
  IndexSchema,
  type Chunk,
  type Bias,
  type SearchIndex,
  type SearchResult,
} from "./types";

export const indexFile = path.join(process.cwd(), "data", "rag-index.json");

export function normalize(vector: number[]): number[] {
  let sumOfSquares = 0;
  for (const number of vector) {
    sumOfSquares += number * number;
  }

  const length = Math.sqrt(sumOfSquares);
  if (length === 0) {
    throw new Error("An embedding cannot be a zero vector.");
  }

  return vector.map((number) => number / length);
}

function matchingWords(text: string): Set<string> {
  // Common words do not help us distinguish one guide from another.
  const ignoredWords = new Set([
    "the",
    "and",
    "that",
    "this",
    "with",
    "have",
    "would",
    "will",
    "from",
    "because",
    "their",
    "they",
    "about",
    "what",
    "when",
    "should",
    "your",
    "only",
    "after",
    "before",
    "for",
    "are",
    "not",
    "but",
    "was",
    "our",
    "you",
    "can",
    "has",
    "all",
    "how",
    "why",
  ]);
  const words = text.toLowerCase().match(/[a-z][a-z0-9'-]{2,}/g) || [];
  return new Set(words.filter((word) => !ignoredWords.has(word)));
}

export function wordScore(query: string, chunk: Chunk, bias: Bias): number {
  const queryWords = matchingWords(query);
  const chunkWords = matchingWords(
    `${chunk.biasName} ${chunk.section} ${chunk.text}`,
  );
  let matches = 0;

  for (const word of queryWords) {
    if (chunkWords.has(word)) {
      matches += 1;
    }
  }

  const names = [bias.name, ...bias.aliases];
  const mentionsBias = names.some((name) =>
    query.toLowerCase().includes(name.toLowerCase()),
  );
  if (mentionsBias) {
    matches += 1.5;
  }

  return Math.min(1, matches / (queryWords.size + 1));
}

export function validateIndex(data: unknown): SearchIndex {
  const index = IndexSchema.parse(data);
  if (index.model !== embeddingModel) {
    throw new Error("The embedding model changed. Run npm run index again.");
  }
  if (index.knowledgeHash !== knowledgeHash()) {
    throw new Error("The knowledge files changed. Run npm run index again.");
  }

  const dimensions = index.chunks[0].embedding.length;
  for (const chunk of index.chunks) {
    if (chunk.embedding.length !== dimensions) {
      throw new Error(
        "The index has inconsistent embeddings. Run npm run index again.",
      );
    }
    if (chunk.embedding.every((number) => number === 0)) {
      throw new Error(
        "The index has an empty embedding. Run npm run index again.",
      );
    }
  }

  return index;
}

export function loadIndex(): SearchIndex {
  if (!fs.existsSync(indexFile)) {
    throw new Error("The knowledge index is missing. Run npm run index first.");
  }
  return validateIndex(JSON.parse(fs.readFileSync(indexFile, "utf8")));
}

export async function searchKnowledge(
  decision: string,
): Promise<SearchResult[]> {
  const index = loadIndex();
  const biases = loadBiases();
  const vectors = await createEmbeddings([decision], true);
  const queryVector = normalize(vectors[0]);
  const ranked: SearchResult[] = [];

  for (const chunk of index.chunks) {
    if (queryVector.length !== chunk.embedding.length) {
      throw new Error(
        "The query and index embeddings do not match. Run npm run index again.",
      );
    }

    let similarity = 0;
    for (let position = 0; position < queryVector.length; position += 1) {
      similarity += queryVector[position] * chunk.embedding[position];
    }

    const bias = biases.find((bias) => bias.id === chunk.biasId);
    if (!bias) {
      throw new Error(
        "The index contains an unknown bias. Run npm run index again.",
      );
    }
    const meaningScore = (similarity + 1) / 2;
    const score = 0.8 * meaningScore + 0.2 * wordScore(decision, chunk, bias);
    const { embedding, ...content } = chunk;
    ranked.push({ ...content, score });
  }

  ranked.sort((first, second) => second.score - first.score);
  const selected: SearchResult[] = [];
  const counts = new Map<string, number>();

  for (const chunk of ranked) {
    const count = counts.get(chunk.biasId) || 0;
    if (count >= 2) {
      continue;
    }
    selected.push(chunk);
    counts.set(chunk.biasId, count + 1);
    if (selected.length === 5) {
      break;
    }
  }

  return selected;
}
