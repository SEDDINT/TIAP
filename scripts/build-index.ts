import fs from "node:fs";
import path from "node:path";
import { knowledgeHash, loadChunks } from "../lib/knowledge";
import { createEmbeddings, embeddingModel } from "../lib/ollama";
import { indexFile, normalize } from "../lib/search";
import type { SearchIndex } from "../lib/types";

async function buildIndex() {
  const chunks = loadChunks();
  const indexedChunks: SearchIndex["chunks"] = [];
  const batchSize = 6;

  console.log(
    `Preparing ${chunks.length} knowledge sections with ${embeddingModel}.`,
  );

  for (let start = 0; start < chunks.length; start += batchSize) {
    const batch = chunks.slice(start, start + batchSize);
    const lastBatch = start + batch.length === chunks.length;
    const texts = batch.map((chunk) => chunk.searchText);
    const vectors = await createEmbeddings(texts, lastBatch);

    for (let position = 0; position < batch.length; position += 1) {
      indexedChunks.push({
        ...batch[position],
        embedding: normalize(vectors[position]),
      });
    }

    console.log(
      `Prepared ${indexedChunks.length} of ${chunks.length} sections.`,
    );
  }

  const index: SearchIndex = {
    version: 1,
    model: embeddingModel,
    createdOn: new Date().toISOString(),
    knowledgeHash: knowledgeHash(),
    chunks: indexedChunks,
  };

  fs.mkdirSync(path.dirname(indexFile), { recursive: true });
  const temporaryFile = `${indexFile}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(index));
  fs.renameSync(temporaryFile, indexFile);
  console.log("The knowledge index is ready. Run npm run dev to open TIAP.");
}

buildIndex().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Index creation failed.",
  );
  console.error(
    "Check that Ollama is running and the embedding model is installed.",
  );
  process.exitCode = 1;
});
