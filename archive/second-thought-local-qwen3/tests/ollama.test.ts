import assert from "node:assert/strict";
import test from "node:test";
import { ollamaUrl, createLocalEmbeddings, createLocalReview, listLocalModels } from "../src/lib/rag/ollama";

const payload = {decision_summary:"A product investment decision", status:"clarify",
  findings:[],questions:["What expected future value justifies continuation?"],
  missing_information:["Forecast future value"],next_step:"Compare future alternatives.",
  limitations:"A preliminary review."};

test("Ollama URL resolves to loopback host",()=>{
  assert.equal(ollamaUrl("/api/chat"),"http://127.0.0.1:11434/api/chat");
});

test("local Ollama embeddings have expected batch count and request payload",async()=>{
  const original = globalThis.fetch;
  globalThis.fetch = (async (input,init)=>{
    assert.equal(input,"http://127.0.0.1:11434/api/embed");
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model,"embeddinggemma:300m");
    assert.equal(body.keep_alive,"0");
    assert.deepEqual(body.input,["one","two"]);
    return new Response(JSON.stringify({embeddings:[[1,0],[0,1]]}),{status:200});
  }) as typeof fetch;
  try {assert.deepEqual(await createLocalEmbeddings(["one","two"],true),[[1,0],[0,1]]);}
  finally {globalThis.fetch=original;}
});

test("local chat returns validated structured review",async()=>{
  const original = globalThis.fetch;
  globalThis.fetch = (async (input,init)=>{
    assert.equal(input,"http://127.0.0.1:11434/api/chat");
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model,"qwen3:4b");
    assert.equal(body.think,false);
    assert.equal(body.stream,false);
    assert.equal(body.options.num_ctx,4096);
    assert.equal(typeof body.format,"object");
    return new Response(JSON.stringify({message:{content:JSON.stringify(payload)},done:true}),{status:200});
  }) as typeof fetch;
  try {assert.deepEqual(await createLocalReview("rules","decision"),payload);}
  finally {globalThis.fetch=original;}
});

test("local model listing reads Ollama tag names",async()=>{
  const original = globalThis.fetch;
  globalThis.fetch = (async()=>new Response(JSON.stringify({models:[{name:"qwen3:4b"},{name:"embeddinggemma:300m"}]}),{status:200})) as typeof fetch;
  try {assert.deepEqual(await listLocalModels(),["qwen3:4b","embeddinggemma:300m"]);}
  finally {globalThis.fetch=original;}
});
