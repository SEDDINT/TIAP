import { NextResponse } from "next/server";
import { loadIndex } from "@/src/lib/rag/retrieval";
import { CHAT_MODEL, EMBEDDING_MODEL, listLocalModels } from "@/src/lib/rag/ollama";

export const runtime = "nodejs";
export async function GET() {
  let index: ReturnType<typeof loadIndex> | null = null;
  let indexError: string | null = null;
  try { index = loadIndex(); }
  catch (err) { indexError = err instanceof Error ? err.message : "Index unavailable"; }
  const installed = await listLocalModels();
  const hasModel = (model:string) => installed.some(name=>name===model || name.startsWith(`${model}:`));
  const ready = !!index?.embeddingModel && hasModel(CHAT_MODEL) && hasModel(EMBEDDING_MODEL);
  return NextResponse.json({
    status: ready ? "ready" : "not_ready",
    local_ollama_reachable: installed.length > 0,
    models: { chat:CHAT_MODEL,chat_installed:hasModel(CHAT_MODEL),embedding:EMBEDDING_MODEL,
      embedding_installed:hasModel(EMBEDDING_MODEL) },
    index: { chunks:index?.chunks.length || 0, embedding_model:index?.embeddingModel || null,
      semantic_ready:!!index?.embeddingModel, error:indexError },
  }, {status: ready ? 200 : 503, headers:{"Cache-Control":"no-store"}});
}
