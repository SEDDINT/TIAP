import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import matter from "gray-matter";
import type { BiasMeta, KnowledgeChunk, Reference, BiasId } from "./types";

const root = path.join(process.cwd(), "knowledge");
const REQUIRED_IDS: BiasId[] = [
  "survivorship-bias", "swimmers-body-illusion", "sunk-cost-fallacy", "contrast-effect",
  "overconfidence-effect", "confirmation-bias", "planning-fallacy", "base-rate-neglect"
];

export function loadTaxonomy(): BiasMeta[] {
  const doc = JSON.parse(fs.readFileSync(path.join(root, "taxonomy.json"), "utf8"));
  const entries = doc.biases as BiasMeta[];
  if (entries.length !== 8 || REQUIRED_IDS.some(id => !entries.some(x => x.id === id))) {
    throw new Error("Unexpected knowledge taxonomy: eight known biases required");
  }
  return entries;
}
export function loadBibliography(): Map<string, Reference> {
  const doc = JSON.parse(fs.readFileSync(path.join(root, "references/bibliography.json"), "utf8"));
  return new Map((doc.references as Reference[]).map(ref => [ref.id, ref]));
}
export function knowledgeFingerprint(): string {
  const files = ["taxonomy.json", "references/bibliography.json", ...loadTaxonomy().map(x => x.file)];
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(file);
    hash.update(fs.readFileSync(path.join(root, file)));
  }
  return hash.digest("hex");
}

// The short retrieval units never cross a bias boundary. Markdown headings are kept
// with their content. Every chunk is independently interpretable by the LLM.
function divideSection(text: string, maxChars = 1700): string[] {
  if (text.length <= maxChars) return [text];
  const paragraphs = text.split(/\n\s*\n/).filter(Boolean);
  const out: string[] = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (current && current.length + paragraph.length + 2 > maxChars) {
      out.push(current.trim());
      current = "";
    }
    if (paragraph.length > maxChars) {
      // Prefer safe text splits where possible, for unusually long prose or lists.
      let remaining = paragraph;
      while (remaining.length > maxChars) {
        const i = remaining.lastIndexOf(" ", maxChars);
        const splitAt = i > maxChars / 2 ? i : maxChars;
        out.push(remaining.slice(0, splitAt).trim());
        remaining = remaining.slice(splitAt).trimStart();
      }
      current = [current, remaining].filter(Boolean).join("\n\n");
    } else current = [current, paragraph].filter(Boolean).join("\n\n");
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

function extractSections(markdown: string): { heading: string; text: string }[] {
  const lines = markdown.split(/\r?\n/);
  const sections: { heading: string; text: string }[] = [];
  let heading = "Introduction";
  let block: string[] = [];
  const push = () => { if (block.join("\n").trim()) sections.push({heading, text: block.join("\n").trim()}); };
  for (const line of lines) {
    if (/^#{2,3} /.test(line)) { push(); heading = line.replace(/^#+ /, ""); block = []; }
    else if (!/^# /.test(line)) block.push(line);
  }
  push();
  return sections;
}

export function loadKnowledgeChunks(): KnowledgeChunk[] {
  const bibliography = loadBibliography();
  const output: KnowledgeChunk[] = [];
  for (const bias of loadTaxonomy()) {
    const raw = fs.readFileSync(path.join(root, bias.file), "utf8");
    const { data, content } = matter(raw);
    if (data.id !== bias.id) throw new Error(`Frontmatter mismatch in ${bias.file}`);
    const refIds = data.reference_ids as string[];
    for (const id of refIds) if (!bibliography.has(id)) throw new Error(`Unknown reference ${id}`);
    let n = 0;
    for (const section of extractSections(content)) {
      for (const sub of divideSection(section.text)) {
        n++;
        const id = `${bias.id}::${String(n).padStart(3,"0")}`;
        const envelope = [
          `Bias: ${bias.name} (${bias.id})`,
          `Section: ${section.heading}`,
          `Scientific status: ${data.scientific_status}; taxonomy status: ${bias.construct_status}`,
          `References: ${refIds.join(", ")}`,
          `Minimum evidence: ${bias.minimum_evidence.join(" | ")}`,
          `Reasons to clarify/abstain: ${bias.do_not_label_when.join(" | ")}`,
          `Policy: assess the stated reasoning, never force a bias label.`,
          `Content: ${sub}`
        ].join("\n");
        output.push({id, biasId:bias.id, biasName:bias.name, section:section.heading,
          text:sub, embedText:envelope, sourceFile:`knowledge/${bias.file}`,
          referenceIds:refIds, scientificStatus:String(data.scientific_status)});
      }
    }
  }
  return output;
}
