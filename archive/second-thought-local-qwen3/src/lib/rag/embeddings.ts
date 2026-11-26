import { createLocalEmbeddings, EMBEDDING_MODEL } from "./ollama";
export { EMBEDDING_MODEL };
export async function embedTexts(texts: string[], unloadAfter = false): Promise<number[][]> {
  return createLocalEmbeddings(texts, unloadAfter);
}
export async function embedOne(text: string): Promise<number[]> {
  // Unload the embedder before Qwen3 generation to fit on an 8 GB M2 Mac.
  return (await embedTexts([text], true))[0];
}
export function normalize(values: number[]): number[] {
  const norm = Math.sqrt(values.reduce((sum, n) => sum + n * n, 0));
  return norm ? values.map(n => n / norm) : values;
}
export function cosineNormalized(a: number[], b: number[]): number {
  if (a.length !== b.length || !a.length) return 0;
  let score = 0;
  for (let i = 0; i < a.length; i++) score += a[i] * b[i];
  return score;
}
