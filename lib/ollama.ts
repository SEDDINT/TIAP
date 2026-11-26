import { z } from "zod";
import { DraftSchema, type Draft } from "./types";

export const chatModel = process.env.OLLAMA_CHAT_MODEL || "qwen3:4b";
export const embeddingModel =
  process.env.OLLAMA_EMBEDDING_MODEL || "embeddinggemma:300m";

export function ollamaUrl(endpoint: string): string {
  const address = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
  const url = new URL(address);
  const localHosts = ["localhost", "127.0.0.1", "[::1]"];

  if (!localHosts.includes(url.hostname) || url.protocol !== "http:") {
    throw new Error("OLLAMA_BASE_URL must be a local HTTP address.");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error(
      "Use a plain local Ollama address without credentials or query parameters.",
    );
  }

  return new URL(endpoint, url.origin).toString();
}

async function postToOllama(endpoint: string, body: unknown) {
  const url = ollamaUrl(endpoint);
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(300_000),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error(
        "The local model took too long. Close other heavy apps and try a shorter decision.",
      );
    }
    throw new Error(
      "TIAP could not reach Ollama. Open the Ollama app and try again.",
    );
  }

  if (!response.ok) {
    throw new Error(
      `Ollama could not complete the request (HTTP ${response.status}). Check the downloaded models.`,
    );
  }

  return response.json();
}

export async function createEmbeddings(
  texts: string[],
  unloadAfter = false,
): Promise<number[][]> {
  const response = await postToOllama("/api/embed", {
    model: embeddingModel,
    input: texts,
    truncate: false,
    keep_alive: unloadAfter ? "0" : "2m",
  });

  const vectorSchema = z.array(z.number().finite()).min(1);
  const vectors = z.array(vectorSchema).parse(response.embeddings);

  if (vectors.length !== texts.length) {
    throw new Error("Ollama returned the wrong number of embeddings.");
  }

  const dimensions = vectors[0]?.length;
  for (const vector of vectors) {
    if (
      vector.length !== dimensions ||
      vector.every((number) => number === 0)
    ) {
      throw new Error("Ollama returned an invalid embedding.");
    }
  }

  return vectors;
}

export async function createReview(
  instructions: string,
  input: string,
): Promise<Draft> {
  const messages = [
    { role: "system", content: instructions },
    { role: "user", content: input },
  ];

  // Some Qwen3 templates open a thinking block even with think:false.
  // Close that block so the model starts its final JSON answer directly.
  if (chatModel.startsWith("qwen3")) {
    messages.push({ role: "assistant", content: "<think>\n\n</think>\n\n" });
  }

  const response = await postToOllama("/api/chat", {
    model: chatModel,
    stream: false,
    think: false,
    format: z.toJSONSchema(DraftSchema),
    messages,
    options: {
      temperature: 0.1,
      num_ctx: Number(process.env.OLLAMA_NUM_CTX || 4096),
      num_predict: Number(process.env.OLLAMA_NUM_PREDICT || 1000),
    },
    keep_alive: "2m",
  });

  if (response.done_reason === "length") {
    throw new Error(
      "The review was cut short. Increase OLLAMA_NUM_PREDICT in .env.local.",
    );
  }
  if (!response.message?.content) {
    throw new Error(
      "The model returned an empty review. Try a shorter decision.",
    );
  }

  return DraftSchema.parse(JSON.parse(response.message.content));
}

export async function listModels(): Promise<string[]> {
  const response = await fetch(ollamaUrl("/api/tags"), {
    signal: AbortSignal.timeout(3000),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      "Ollama is not responding. Open the Ollama app and try again.",
    );
  }

  const data = await response.json();
  const schema = z.object({ models: z.array(z.object({ name: z.string() })) });
  return schema.parse(data).models.map((model) => model.name);
}
