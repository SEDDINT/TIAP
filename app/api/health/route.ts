import { NextResponse } from "next/server";
import { chatModel, embeddingModel, listModels } from "@/lib/ollama";
import { loadIndex } from "@/lib/search";
import type { Health } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const problems: string[] = [];
  let chunkCount = 0;

  try {
    chunkCount = loadIndex().chunks.length;
  } catch (error) {
    problems.push(
      error instanceof Error ? error.message : "The index is unavailable.",
    );
  }

  try {
    const installedModels = await listModels();
    for (const model of [chatModel, embeddingModel]) {
      if (!installedModels.includes(model)) {
        problems.push(`Download the model with: ollama pull ${model}`);
      }
    }
  } catch {
    problems.push("Open the Ollama app so TIAP can reach the local models.");
  }

  const health: Health = {
    status: problems.length === 0 ? "ready" : "not_ready",
    models: { chat: chatModel, embedding: embeddingModel },
    index: { chunks: chunkCount },
    problems,
  };

  return NextResponse.json(health, {
    status: health.status === "ready" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
