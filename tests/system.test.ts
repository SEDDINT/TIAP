import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  knowledgeHash,
  loadBiases,
  loadChunks,
  splitIntoSections,
} from "../lib/knowledge";
import {
  createEmbeddings,
  createReview,
  embeddingModel,
  ollamaUrl,
} from "../lib/ollama";
import { checkReview, makeReviewInput, quoteIsPresent } from "../lib/review";
import { normalize, validateIndex, wordScore } from "../lib/search";
import type { Draft, SearchResult } from "../lib/types";

const biases = loadBiases();
const chunks = loadChunks();
const candidate = chunks.find((chunk) => chunk.biasId === "sunk-cost-fallacy")!;
const retrieved: SearchResult[] = [{ ...candidate, score: 0.9 }];
const decision = "We have already spent a large amount on this project.";

function exampleDraft(): Draft {
  return {
    decision_summary: "A project continuation decision.",
    status: "identify",
    findings: [
      {
        bias_id: "sunk-cost-fallacy",
        concern: "The role of past spending needs examination.",
        evidence_quote: "already spent a large amount",
        alternative_explanation: "Future benefits may justify continuing.",
        confidence: "low",
      },
    ],
    questions: [],
    missing_information: [],
    next_step: "Compare future costs and benefits.",
    limitations: "This is a review of the supplied reasoning.",
  };
}

test("all eight guides retain their worked examples, questions and mitigations", () => {
  assert.equal(biases.length, 8);
  assert.equal(new Set(chunks.map((chunk) => chunk.biasId)).size, 8);

  for (const bias of biases) {
    const text = fs.readFileSync(`knowledge/${bias.file}`, "utf8");
    assert.equal((text.match(/^### .+-example-positive-/gm) || []).length, 3);
    assert.equal(
      (text.match(/^### .+-example-counterexample-/gm) || []).length,
      2,
    );
    assert.equal((text.match(/^### .+-example-ambiguous-/gm) || []).length, 2);
    assert.equal((text.match(/^### Technique /gm) || []).length, 3);
    assert.ok(text.includes("5. "));
    assert.ok(!text.includes("reference_ids"));
    assert.ok(!text.includes("## Academic references"));
  }
});

test("chunks keep an example with its interpretation and do not mix biases", () => {
  const example = chunks.find(
    (chunk) => chunk.section === "planning-fallacy-example-positive-1",
  )!;
  assert.ok(example.text.includes("**Scenario:**"));
  assert.ok(example.text.includes("**Interpretation:**"));
  assert.ok(example.searchText.includes("Minimum evidence:"));
  assert.ok(example.searchText.includes("When to ask or withhold a label:"));
  assert.equal(example.biasId, "planning-fallacy");
  assert.deepEqual(
    splitIntoSections("# Title\n\n## One\nFirst\n\n### Two\nSecond"),
    [
      { heading: "One", text: "First" },
      { heading: "Two", text: "Second" },
    ],
  );
});

test("every candidate gets its evidence rules without source records", () => {
  const input = JSON.parse(makeReviewInput(decision, biases, retrieved));
  assert.deepEqual(
    input.candidate_guides[0].minimum_evidence,
    biases.find((bias) => bias.id === candidate.biasId)!.minimum_evidence,
  );
  assert.equal(input.candidate_guides.length, 1);
  assert.equal(input.bibliography, undefined);
  assert.equal(input.knowledge_excerpts[0].text, candidate.text);
});

test("index validation rejects changed knowledge, changed models and broken dimensions", () => {
  const index = {
    version: 1,
    model: embeddingModel,
    knowledgeHash: knowledgeHash(),
    createdOn: new Date().toISOString(),
    chunks: [{ ...candidate, embedding: [1, 0] }],
  };
  assert.equal(validateIndex(index).chunks.length, 1);
  assert.throws(
    () => validateIndex({ ...index, knowledgeHash: "outdated" }),
    /knowledge files changed/,
  );
  assert.throws(
    () => validateIndex({ ...index, model: "another-model" }),
    /embedding model changed/,
  );
  assert.throws(
    () =>
      validateIndex({
        ...index,
        chunks: [...index.chunks, { ...candidate, embedding: [1] }],
      }),
    /inconsistent/,
  );
  assert.throws(() => validateIndex({ ...index, chunks: [] }));
  assert.deepEqual(normalize([3, 4]), [0.6, 0.8]);
  assert.throws(() => normalize([0, 0]), /zero vector/);
});

test("word matching recognizes an explicit bias name", () => {
  const matching = wordScore(
    "sunk cost fallacy",
    candidate,
    biases.find((bias) => bias.id === candidate.biasId)!,
  );
  const unrelated = wordScore(
    "weather forecast",
    candidate,
    biases.find((bias) => bias.id === candidate.biasId)!,
  );
  assert.ok(matching > unrelated);
});

test("quotes must come from the decision and cannot be very short", () => {
  assert.ok(quoteIsPresent(decision, "ALREADY spent a large amount"));
  assert.ok(!quoteIsPresent(decision, "future profit is negative"));
  assert.ok(!quoteIsPresent(decision, "spent"));
});

test("mechanical checks reject invented evidence and request clarification", () => {
  const draft = exampleDraft();
  draft.findings[0].evidence_quote = "The expected future value is negative";
  const review = checkReview(draft, decision, biases, retrieved);
  assert.equal(review.findings.length, 0);
  assert.equal(review.status, "clarify");
  assert.equal(review.questions.length, 1);
  assert.equal(review.validation.rejected_findings, 1);
  assert.ok(review.next_step.includes("missing evidence"));
});

test("only known, retrieved labels are accepted and duplicates are removed", () => {
  const draft = exampleDraft();
  draft.findings.push({ ...draft.findings[0] });
  draft.findings.push({ ...draft.findings[0], bias_id: "unknown-bias" });
  draft.findings.push({ ...draft.findings[0], bias_id: "planning-fallacy" });
  const review = checkReview(draft, decision, biases, retrieved);
  assert.equal(review.findings.length, 1);
  assert.equal(review.findings[0].bias_name, "Sunk Cost Fallacy");
  assert.equal(review.validation.rejected_findings, 3);
  assert.equal(review.status, "identify");
});

test("no finding is required when the model reports no clear bias", () => {
  const draft = exampleDraft();
  draft.status = "no clear bias";
  draft.findings = [];
  const review = checkReview(draft, decision, biases, retrieved);
  assert.equal(review.status, "no clear bias");
  assert.deepEqual(review.findings, []);
});

test("the model client uses local structured requests and rejects malformed embeddings", async (context) => {
  const responses: unknown[] = [
    {
      embeddings: [
        [1, 0],
        [0, 1],
      ],
    },
    { embeddings: [[0, 0]] },
    { message: { content: JSON.stringify(exampleDraft()) } },
    { done_reason: "length", message: { content: "{}" } },
  ];
  const requests: { url: string; body: Record<string, unknown> }[] = [];

  context.mock.method(
    globalThis,
    "fetch",
    async (url: string, options: RequestInit) => {
      requests.push({ url, body: JSON.parse(String(options.body)) });
      return new Response(JSON.stringify(responses.shift()), { status: 200 });
    },
  );

  assert.deepEqual(await createEmbeddings(["first", "second"], true), [
    [1, 0],
    [0, 1],
  ]);
  assert.equal(requests[0].body.keep_alive, "0");
  assert.equal(requests[0].url, "http://127.0.0.1:11434/api/embed");
  await assert.rejects(createEmbeddings(["invalid"]), /invalid embedding/);
  assert.deepEqual(await createReview("rules", "input"), exampleDraft());
  assert.equal(requests[2].body.think, false);
  const messages = requests[2].body.messages as {
    role: string;
    content: string;
  }[];
  assert.equal(messages.at(-1)?.content, "<think>\n\n</think>\n\n");
  assert.equal(typeof requests[2].body.format, "object");
  await assert.rejects(createReview("rules", "input"), /cut short/);
});

test("connection failures give a useful message", async (context) => {
  context.mock.method(globalThis, "fetch", async () => {
    const error = new Error("request timed out");
    error.name = "TimeoutError";
    throw error;
  });
  await assert.rejects(
    createEmbeddings(["example"]),
    /local model took too long/,
  );
});

test("remote Ollama addresses are rejected", () => {
  const previousAddress = process.env.OLLAMA_BASE_URL;
  try {
    process.env.OLLAMA_BASE_URL = "https://example.com";
    assert.throws(() => ollamaUrl("/api/chat"), /local HTTP/);
    process.env.OLLAMA_BASE_URL = "http://[::1]:11434";
    assert.equal(ollamaUrl("/api/chat"), "http://[::1]:11434/api/chat");
  } finally {
    if (previousAddress === undefined) {
      delete process.env.OLLAMA_BASE_URL;
    } else {
      process.env.OLLAMA_BASE_URL = previousAddress;
    }
  }
});
