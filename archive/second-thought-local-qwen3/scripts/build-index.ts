import fs from "node:fs";
import path from "node:path";
import { embedTexts, EMBEDDING_MODEL, normalize } from "../src/lib/rag/embeddings";
import { createLexicalIndex } from "../src/lib/rag/retrieval";

async function main() {
  const index = createLexicalIndex();
  const lexicalOnly = process.argv.includes("--lexical-only");
  if (!lexicalOnly) {
    
    // Sequential, bounded embedding batches: reproducible order, controlled API load.
    const batchSize = 6; // small batches for 8 GB unified RAM
    const vectors: number[][] = [];
    for (let i = 0; i < index.chunks.length; i += batchSize) {
      const batch = index.chunks.slice(i, i + batchSize);
      vectors.push(...(await embedTexts(batch.map(x => x.embedText), i + batch.length >= index.chunks.length)).map(normalize));
      console.log(`Embedded ${Math.min(i + batch.length, index.chunks.length)}/${index.chunks.length}`);
    }
    index.embeddingModel = EMBEDDING_MODEL;
    index.dimension = vectors[0]?.length ?? null;
    index.chunks = index.chunks.map((c, i) => ({...c, embedding:vectors[i]}));
  }
  fs.mkdirSync(path.join(process.cwd(),"data"), {recursive:true});
  const file = path.join(process.cwd(),"data/rag-index.json");
  fs.writeFileSync(file, JSON.stringify(index), "utf8");
  console.log(`Indexed ${index.chunks.length} chunks from 8 bias files: ${file} (${index.embeddingModel || "lexical fallback"})`);
}
main().catch(e => {console.error(e); process.exitCode = 1;});
