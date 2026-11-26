import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import matter from "gray-matter";
import { BiasSchema, biasIds, type Bias, type Chunk } from "./types";

const knowledgeFolder = path.join(process.cwd(), "knowledge");

export function loadBiases(): Bias[] {
  const file = path.join(knowledgeFolder, "taxonomy.json");
  const taxonomy = JSON.parse(fs.readFileSync(file, "utf8"));
  const biases = BiasSchema.array().parse(taxonomy.biases);
  const uniqueIds = new Set(biases.map((bias) => bias.id));

  if (biases.length !== biasIds.length || uniqueIds.size !== biasIds.length) {
    throw new Error(
      "The knowledge base must contain the eight supported biases.",
    );
  }

  return biases;
}

// A changed knowledge file means the search index must be rebuilt.
export function knowledgeHash(): string {
  const hash = createHash("sha256");
  const files = ["taxonomy.json"];

  for (const bias of loadBiases()) {
    files.push(bias.file);
  }

  for (const file of files) {
    hash.update(file);
    hash.update(fs.readFileSync(path.join(knowledgeFolder, file)));
  }

  return hash.digest("hex");
}

export function splitIntoSections(markdown: string) {
  const sections: { heading: string; text: string }[] = [];
  let heading = "Introduction";
  let lines: string[] = [];

  function saveSection() {
    const text = lines.join("\n").trim();
    if (text) {
      sections.push({ heading, text });
    }
  }

  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("## ") || line.startsWith("### ")) {
      saveSection();
      heading = line.replace(/^#+ /, "");
      lines = [];
    } else if (!line.startsWith("# ")) {
      lines.push(line);
    }
  }

  saveSection();
  return sections;
}

export function loadChunks(): Chunk[] {
  const chunks: Chunk[] = [];

  for (const bias of loadBiases()) {
    const file = path.join(knowledgeFolder, bias.file);
    const markdown = fs.readFileSync(file, "utf8");
    const guide = matter(markdown);

    if (guide.data.id !== bias.id) {
      throw new Error(`The guide ID does not match the taxonomy: ${bias.file}`);
    }

    const sections = splitIntoSections(guide.content);

    for (const [sectionNumber, section] of sections.entries()) {
      // Include the rules with each chunk so its meaning is not lost in search.
      const searchText = [
        `Bias: ${bias.name}`,
        `Scientific status: ${bias.construct_status}`,
        `Section: ${section.heading}`,
        `Minimum evidence: ${bias.minimum_evidence.join(" | ")}`,
        `When to ask or withhold a label: ${bias.do_not_label_when.join(" | ")}`,
        section.text,
      ].join("\n");

      chunks.push({
        id: `${bias.id}::${sectionNumber + 1}`,
        biasId: bias.id,
        biasName: bias.name,
        section: section.heading,
        text: section.text,
        searchText,
      });
    }
  }

  return chunks;
}
