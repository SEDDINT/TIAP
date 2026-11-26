# Start Second Thought on your Mac

1. Download and install **Ollama for Mac** from https://ollama.com/download/mac and make sure it is running.
2. In Terminal:

   ```bash
   ollama pull qwen3:4b
   ollama pull embeddinggemma:300m
   ```

3. Extract the ZIP into Downloads. **Enter the application folder** (the one that contains `package.json`):

   ```bash
   cd ~/Downloads/second-thought-local-qwen3
   ls package.json
   npm install
   cp .env.example .env.local
   npm run index
   npm run dev
   ```

4. Open **http://localhost:3000** and click a sample business scenario to test it.

No OpenAI key is necessary. If you receive `ENOENT package.json`, you're in the wrong directory. If Ollama refuses a connection, open the Ollama Mac app. For evaluation and troubleshooting, see `README.md`.
