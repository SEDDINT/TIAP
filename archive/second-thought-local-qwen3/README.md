# Second Thought — Local Qwen3 4B Edition

A locally hosted **Next.js + TypeScript** cognitive-bias review application. Submit a business decision, retrieve source-grounded psychology knowledge (RAG), and receive a structured review identifying supported potential biases, alternative explanations, clarifying questions, and research sources. **The application sends no decision data to OpenAI or other remote AI providers.** The model runs on your own Mac through Ollama.

> **What works:** Next.js decision-review screen, native Ollama chat, local Ollama embeddings, versioned vector index, citation/evidence validation, readiness endpoint, retrieval debug endpoint and a baseline-vs-guarded evaluation runner. A multi-turn persisted chat, accounts, real-time collaboration and production security are outside this prototype's scope.

## Quick start — MacBook Air M2, 8 GB RAM

### 1. Install prerequisites

- [Node.js 22+](https://nodejs.org/)
- [Ollama for macOS](https://ollama.com/download/mac). Start the Ollama app (or run `ollama serve` if not already running).
- At least ~4 GB disk space for model downloads, plus installation/index storage. Actual RAM use is greater than download sizes.

**In Terminal:**

```bash
ollama pull qwen3:4b
ollama pull embeddinggemma:300m
ollama list
```

These are exact Ollama model tags: `qwen3:4b` (quantized ~2.5 GB download) and `embeddinggemma:300m` (~622 MB download). Neither is an OpenAI model. On 8 GB unified memory, keep other heavy apps closed and avoid parallel AI workloads.

### 2. Open the *application* project folder

Unzip this file and open Terminal **inside the extracted `second-thought-local-qwen3` folder**. The directory must contain `package.json`.

```bash
cd ~/Downloads/second-thought-local-qwen3  # adapt to the folder where you extracted it
ls package.json
npm install
cp .env.example .env.local
```

You **do not need an OpenAI API key**, a credit card, Docker, or a cloud account.

### 3. Create your local vector index

```bash
npm run index
```

This embeds the eight knowledge files (roughly 176 chunks) **on your Mac**, using EmbeddingGemma. It may take a while on the first run. Re-run after changing the psychology files or changing the embedding model.

If you're just checking the code without Ollama, you can create an offline **lexical-only test index** with `npm run index:lexical`, but normal `/api/analyze` intentionally requires semantic embeddings; lexical-only indexing does **not** enable full RAG.

### 4. Start the app

```bash
npm run dev
```

Open **http://localhost:3000**. You will see a decision-review form with examples, a local-readiness indicator, and a structured result screen. First generation may be slow while Ollama loads the model. All inference is local.

### 5. Verify backend manually (optional)

```bash
curl -s http://localhost:3000/api/health
curl -s http://localhost:3000/api/analyze \
  -H 'Content-Type: application/json' \
  -d '{"decision":"We invested $200,000 already. We want to continue funding the product solely because we spent so much, even though forecast future value is negative."}'
```

## Local architecture

```text
Browser (localhost:3000) -> POST /api/analyze (Next.js)
                                    |
                              EmbeddingGemma via localhost:11434/api/embed
                                    |
                              Local cosine + lexical search (top 5 chunks)
                                    |
                              RAG evidence + eight-bias taxonomy
                                    |
                              Qwen3 4B via localhost:11434/api/chat
                                    |
                              Zod JSON parsing + deterministic guardrails
                                    |
                              Decision Review JSON + citations -> browser

Offline: 48 synthetic evaluation scenarios -> scripts/evaluate.ts (NEVER indexed)
```

**Privacy:** This project does not make outbound AI requests. It checks that the Ollama base URL is localhost. The user-entered decision stays on the browser, Next.js server, and local Ollama instance. The UI uses system fonts (no external font CDN). No account/login, server-side chat history, or telemetry is implemented. If you deploy the app to a remote host, the meaning of "local" changes; this package is intended for development on your Mac, not public hosting.

## Configuration

Edit `.env.local` only when needed:

```dotenv
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_CHAT_MODEL=qwen3:4b
OLLAMA_EMBEDDING_MODEL=embeddinggemma:300m
OLLAMA_NUM_CTX=4096
OLLAMA_NUM_PREDICT=1000
ENABLE_DEBUG_RETRIEVAL=false
```

The system uses Ollama's native `POST /api/chat` with `think:false`, JSON Schema constrained output, temperature 0.1, 4,096-token context, and one model call per analysis. Embeddings use native `POST /api/embed` with the embedding model unloaded after single-query retrieval to reduce memory pressure. Indexing uses small batches. If the response is cut off or JSON formatting fails, increase `OLLAMA_NUM_PREDICT` in small increments (for example, 1400), close other apps, and try again. The 4B model can still make reasoning and citation errors; guardrails cannot eliminate them.

## API routes

- `GET /api/health`: readiness of local Ollama models and semantic index.
- `POST /api/analyze`: JSON `{ "decision": "..." }` (20–8000 characters); returns structured Decision Review. Guardrails always enabled in this public endpoint.
- `POST /api/retrieve`: development-only retrieval diagnostics. Requires `ENABLE_DEBUG_RETRIEVAL=true` and `NODE_ENV=development`; don't enable on public networks.

Finding evidence is checked against an exact substring of the user's decision. Label IDs must be one of eight and present among retrieved candidates; cited reference IDs must belong to the appropriate bias and resolve in the bibliography. The model can return **no clear bias** or **clarify** instead of forcing a label. These are mechanical checks, **not** proof of psychological correctness.

## Run the experiments

```bash
npm run typecheck
npm test
npm run evaluate -- --mode baseline --out evaluation-results/baseline
npm run evaluate -- --mode guarded --out evaluation-results/guarded
```

For a quick live test use `--limit 3`. For the university report compare both modes on **all 48 scenarios**. Results include JSON with per-case reviews, CSV, precision, recall, false positives, clarifications, and rejected findings. The scripts do **not** automatically output a formal statistical significance claim. Keep the same model and index for both experiment arms. The baseline uses the same structured output and retrieval but removes the stricter evidence rules; it is not equivalent to an unconstrained general chatbot. The scenarios are synthetic, and their labels are authored rather than independent clinical assessments.

**Very important:** The evaluation scenarios are held out from the retrieval index. Do not add `knowledge/evaluation/scenarios.json` to the RAG corpus or optimize the prompt against those scenarios and then call them held out.

## Troubleshooting

| Symptom | What to do |
|---|---|
| `ENOENT ... package.json` | You're in the knowledge-base folder, not the application folder. Run `ls package.json` first. |
| Health says Ollama unavailable | Open the Ollama app or run `ollama serve`. Check `curl http://127.0.0.1:11434/api/tags`. |
| Missing `qwen3:4b` | `ollama pull qwen3:4b` |
| Missing `embeddinggemma:300m` | `ollama pull embeddinggemma:300m` |
| Index missing or stale | `npm run index` from the app folder. The old OpenAI index is intentionally not reusable. |
| Mac becomes slow | Close other memory-hungry apps, use only one request at a time, reduce `OLLAMA_NUM_CTX`, or try the smaller `qwen3:1.7b` as a fallback (not the default). |
| Invalid JSON / truncated output | The model failed the structured-output contract. Increase `OLLAMA_NUM_PREDICT` or shorten the submitted decision. |
| Model gives no findings | Inspect supporting evidence and retrieval coverage. No forced labels is intentional. |

## Project contents

```text
app/page.tsx                   interactive decision-review UI
app/globals.css                responsive local CSS (no external resources)
app/api/analyze/route.ts       protected analysis endpoint
app/api/health/route.ts        local model and index readiness
app/api/retrieve/route.ts      development-only retrieval diagnostics
src/lib/rag/ollama.ts          direct local Ollama REST integration
src/lib/rag/embeddings.ts      embedding vector normalization and cosine
src/lib/rag/knowledge.ts       Markdown ingest + source IDs + chunking
src/lib/rag/retrieval.ts       hybrid local vector and keyword retrieval
src/lib/rag/prompts.ts         psychology-focused system instructions
src/lib/rag/analyze.ts         RAG + structured generation
src/lib/rag/guardrails.ts      label/evidence/citation validation
scripts/build-index.ts        creates semantic vector index locally
scripts/evaluate.ts           baseline and guarded comparisons
knowledge/                    all eight original bias entries + bibliography
knowledge/evaluation/         48 synthetic scenarios, excluded from RAG
```

## Limits and responsible use

- This is a research prototype; its findings are hypotheses about **reasoning**, not clinical diagnoses or expert financial/legal advice.
- Eight included concepts are not equivalent to all possible cognitive biases. "Swimmer's Body Illusion" is a popular name for selection-versus-treatment confusion, not a separately validated psychological construct.
- The original research bibliography remains intact. Citation ID checks verify provenance; they do not independently prove the generated argument is scientifically correct.
- No authentication, public-host hardening, rate limiting, encrypted data store, user management, or access control is provided. **Do not expose the development server to the public Internet.**
- The 4B local model has not been benchmarked by this repository on your actual machine until you run the 48-scenario evaluation.
