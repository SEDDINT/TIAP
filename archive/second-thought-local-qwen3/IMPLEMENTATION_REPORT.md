# Implementation report — Local Qwen3 4B edition

## Scope and changes

Updated the earlier OpenAI-backed RAG prototype to a **local-only Qwen3 4B + EmbeddingGemma application** for an 8 GB M2 MacBook Air:

- Removed the `openai` npm runtime dependency and all OpenAI API credentials and requests.
- Added native Ollama `/api/chat` and `/api/embed` calls in `src/lib/rag/ollama.ts`.
- Configured Qwen3 `qwen3:4b`, EmbeddingGemma `embeddinggemma:300m`, and 4,096-token context by default.
- Constrained generation using Zod v4 JSON Schema, followed by independent Zod parsing and existing deterministic guardrails.
- Reduced retrieval to a maximum of five chunks and two per bias; indexing uses six-text batches. The embedding model unloads after runtime query embedding to conserve memory.
- Added a responsive local user interface for entering decisions and displaying findings, sourced references, clarification questions, and safer alternatives.
- Added a health endpoint checking whether both Ollama models and the current semantic index are available.
- Preserved all eight original psychology bias files, bibliography, taxonomy, and 48 synthetic testing scenarios; the evaluation scenarios remain excluded from RAG indexing.
- Preserved baseline and guarded evaluation modes for before/after comparison. Baseline remains offline evaluation only.
- Added API mock unit tests for the local Ollama client and step-by-step Mac setup instructions.

## Checks performed in this environment

- **Source code:** 19 TypeScript/TSX source and test files parsed by the TypeScript compiler parser with **zero syntax errors**.
- **Research data:** `validate_knowledge.py` passed **709 checks**, finding eight bias entries, 21 academic references, and 48 synthetic scenarios.
- **Folder structure:** `package.json`, `.env.example`, knowledge base, route handlers, scripts and tests are present.
- **Data separation:** The evaluation scenarios remain in `knowledge/evaluation/`; index construction reads only bias knowledge, taxonomy and bibliography.

## Checks that cannot honestly be claimed yet

- **npm installation / full TypeScript typecheck:** npm package registry resolution failed with `EAI_AGAIN` in the execution environment. Dependencies could not be installed; npm tests and Next.js build were therefore not executed.
- **Live local Qwen3 output:** No Ollama service or downloaded Qwen3/EmbeddingGemma models are present in the execution environment. No live local embedding, review generation, browser-based end-to-end test, or 48-scenario accuracy benchmark was run here.
- **Mac performance:** Actual peak unified memory use and response latency need to be measured on the user's M2 8 GB laptop.

## Next verification steps on the user's Mac

```bash
ollama pull qwen3:4b
ollama pull embeddinggemma:300m
cd /path/to/second-thought-local-qwen3
npm install
cp .env.example .env.local
npm run index
npm run typecheck
npm test
npm run dev
```

Open `http://localhost:3000`; submit an example scenario, confirm source links, and then run:

```bash
npm run evaluate -- --mode baseline --out evaluation-results/baseline
npm run evaluate -- --mode guarded --out evaluation-results/guarded
```

Capture accuracy, false positives, error counts and elapsed time. Do not assert that Qwen3 4B is accurate until evaluation is complete. Do not use the synthetic scenarios in the RAG corpus.

## Limitations

This is an academic research prototype. It is not authenticated, rate-limited, multi-user, publicly hosted, clinically validated, or guaranteed to detect every cognitive bias. Citation validation checks reference IDs and verbatim evidence anchoring, not the scientific correctness of all interpretations. The UI supports a single decision-review at a time, not persistent multi-turn chat. The original research citations are carried over as provided; the present implementation did not independently re-verify every paper.
