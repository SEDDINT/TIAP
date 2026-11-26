/** Local Ollama REST client. Never communicates with OpenAI or a cloud model. */
import { z } from "zod";
import { DraftSchema, type Draft } from "./schema";

export const CHAT_MODEL = process.env.OLLAMA_CHAT_MODEL || "qwen3:4b";
export const EMBEDDING_MODEL = process.env.OLLAMA_EMBEDDING_MODEL || "embeddinggemma:300m";
const BASE_URL = (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/+$/, "");

// This package is intentionally local-only; do not let deployment settings send private
// business reasoning to a remote provider or an arbitrary hostname.
export function ollamaUrl(path: string): string {
  const url = new URL(BASE_URL);
  if (!(["127.0.0.1", "localhost", "::1"].includes(url.hostname))) {
    throw new Error("OLLAMA_BASE_URL must point to local Ollama (localhost/127.0.0.1)");
  }
  if (url.protocol !== "http:" || url.username || url.password || url.search || url.hash) {
    throw new Error("OLLAMA_BASE_URL must be an uncredentialed local HTTP URL");
  }
  return new URL(path, `${url.origin}/`).toString();
}

async function postOllama<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
  let response: Response;
  try {
    response = await fetch(ollamaUrl(path), {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (error) {
    throw new Error(`Cannot reach local Ollama. Start Ollama and verify http://127.0.0.1:11434. ${String(error)}`);
  }
  if (!response.ok) {
    const details = (await response.text()).slice(0, 600);
    throw new Error(`Ollama ${path} returned ${response.status}: ${details}`);
  }
  return response.json() as Promise<T>;
}

export async function listLocalModels(): Promise<string[]> {
  try {
    const response = await fetch(ollamaUrl("/api/tags"), {
      signal: AbortSignal.timeout(2500), cache: "no-store",
    });
    if (!response.ok) return [];
    const result = await response.json() as {models?: {name:string}[]};
    return result.models?.map(m => m.name) ?? [];
  } catch { return []; }
}

export async function createLocalEmbeddings(texts: string[], unloadAfter = false): Promise<number[][]> {
  if (!texts.length) return [];
  const response = await postOllama<{embeddings: number[][]}>("/api/embed", {
    model: EMBEDDING_MODEL,
    input: texts,
    truncate: false,
    // On 8 GB RAM, unload the embedder before loading Qwen3 for generation.
    keep_alive: unloadAfter ? "0" : "2m",
  }, 180_000);
  if (!Array.isArray(response.embeddings) || response.embeddings.length !== texts.length ||
      !response.embeddings.every(v=>Array.isArray(v) && v.length>0 && v.every(Number.isFinite))) {
    throw new Error("Ollama returned malformed embeddings (or mismatched batch length)");
  }
  return response.embeddings;
}

export async function createLocalReview(system: string, prompt: string): Promise<Draft> {
  // Zod v4 produces a JSON schema, passed to Ollama's native constrained-generation API.
  const schema = z.toJSONSchema(DraftSchema);
  const raw = await postOllama<{message?:{content?:string},done_reason?:string}>("/api/chat", {
    model: CHAT_MODEL,
    stream: false,
    think: false,
    format: schema,
    messages: [
      {role: "system", content: system},
      {role: "user", content: prompt},
    ],
    options: {
      temperature: 0.1,
      num_ctx: Number(process.env.OLLAMA_NUM_CTX || 4096),
      num_predict: Number(process.env.OLLAMA_NUM_PREDICT || 1000),
    },
    keep_alive: "2m",
  }, 240_000);
  if (!raw.message?.content) throw new Error("Qwen3 produced an empty structured response");
  if (raw.done_reason === "length") throw new Error("Qwen3 output was truncated; increase OLLAMA_NUM_PREDICT");
  let decoded: unknown;
  try { decoded = JSON.parse(raw.message.content); }
  catch { throw new Error("Qwen3 did not return valid JSON"); }
  const parsed = DraftSchema.safeParse(decoded);
  if (!parsed.success) throw new Error(`Qwen3 returned an invalid review: ${parsed.error.issues.slice(0,3).map(i=>i.message).join("; ")}`);
  return parsed.data;
}
