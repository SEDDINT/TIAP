# TIAP

A local business reasoning assistant that reviews decisions for potential cognitive biases. TIAP uses Qwen3 through Ollama and a local knowledge index built with EmbeddingGemma.

## Run locally

Requires Node.js 22.9 or newer and [Ollama](https://ollama.com/) running on this computer.

```sh
git clone https://github.com/SEDDINT/TIAP.git
cd TIAP
npm ci
ollama pull qwen3:4b
ollama pull embeddinggemma:300m
npm run index
npm run dev
```

Open http://127.0.0.1:3000. Optional settings are documented in `.env.example`; copy it to `.env.local` to override the defaults. The search index and local settings are generated locally and ignored by Git.

## Checks

```sh
npm test
npm run typecheck
npm run build
```

## Repository layout

- `app/`: interface and API routes.
- `lib/`: local model client, retrieval and review validation.
- `knowledge/`: eight bias guides and their taxonomy.
- `scripts/`: search-index generation.
- `tests/`: software behavior checks.
- `RUN.txt`: detailed setup and usage instructions.
- `archive/`: original research, the earlier prototype, screenshots, report and original STH ZIP. These are historical references; the current application runs from the repository root.

The current app was migrated from STH and renamed TIAP. Its package version remains `1.0.0`. Commit and push changes from this repository to track future work; create version tags when releasing. Historical archive files retain their original names and content.
