"use client";

import { useEffect, useState, type FormEvent } from "react";

type Source = {id:string;title:string;year:number;url:string};
type Finding = {bias_id:string;bias_name:string;concern:string;evidence_quote:string;
  alternative_explanation:string;confidence:"low"|"medium"|"high";sources:Source[]};
type Review = {decision_summary:string;status:"identify"|"clarify"|"no clear bias";
  findings:Finding[];questions:string[];missing_information:string[];next_step:string;
  limitations:string;validation:{rejected_findings:number;reasons:string[]};
  meta:{model:string;retrieval_mode:string;analysis_mode:string}};
type Health = {status:string;local_ollama_reachable:boolean;
  models:{chat:string;chat_installed:boolean;embedding:string;embedding_installed:boolean};
  index:{chunks:number;semantic_ready:boolean;error:string|null}};

const examples = [
  {title:"Product investment", text:"Our company has invested $200,000 in a software product. Customer adoption is low, and we have no reliable forecast of future demand. Some of us want to keep funding it primarily because we've already spent so much. Should we continue?"},
  {title:"Hiring decision", text:"We interviewed a candidate right after someone who performed very poorly. The new candidate seemed impressive by comparison, but we haven't checked their performance against the job criteria or the other applicants. I want to offer them the role."},
  {title:"Project timeline", text:"We estimated this software migration will take three weeks, although our last four similar migrations required between six and ten weeks. The team believes this time will be different because everyone is motivated."},
];

function SvgIcon({name,size=20}:{name:"spark"|"arrow"|"check"|"shield"|"book"|"copy"|"reset"|"alert";size?:number}) {
  const common={width:size,height:size,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
  if(name==="spark") return <svg {...common}><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z"/><path d="m19 17 .6 1.4L21 19l-1.4.6L19 21l-.6-1.4L17 19l1.4-.6L19 17Z"/></svg>;
  if(name==="arrow") return <svg {...common}><path d="M5 12h14m-6-6 6 6-6 6"/></svg>;
  if(name==="check") return <svg {...common}><path d="m5 12 4 4L19 6"/></svg>;
  if(name==="shield") return <svg {...common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>;
  if(name==="book") return <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z"/><path d="M4 19.5v-13M8 8h8"/></svg>;
  if(name==="copy") return <svg {...common}><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>;
  if(name==="reset") return <svg {...common}><path d="M3 11a9 9 0 1 0 2.6-6.4L3 7"/><path d="M3 3v4h4"/></svg>;
  return <svg {...common}><path d="M12 9v4m0 4h.01M10.3 3.8 2.2 18A2 2 0 0 0 4 21h16a2 2 0 0 0 1.8-3L13.7 3.8a2 2 0 0 0-3.4 0Z"/></svg>;
}

function ReviewView({review}:{review:Review}) {
  const [copied,setCopied] = useState(false);
  const copyReview = async () => {
    const text=[review.decision_summary,...review.findings.map(f=>`${f.bias_name}: ${f.concern}\nEvidence: ${f.evidence_quote}\nAlternative: ${f.alternative_explanation}`),
      ...review.questions.map((q,i)=>`${i+1}. ${q}`),`Next step: ${review.next_step}`,`Limitations: ${review.limitations}`].join("\n\n");
    try {await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),2000);} catch {/* Browser may block clipboard. */}
  };
  return <section className="review" aria-live="polite">
    <div className="review-heading">
      <div><span className="eyebrow">DECISION REVIEW</span><h2>A second perspective</h2></div>
      <button type="button" className="quiet-button" onClick={copyReview}><SvgIcon name={copied?"check":"copy"} size={16}/>{copied?"Copied":"Copy"}</button>
    </div>
    <div className="summary-card">
      <div className="row-between"><span className="small-label">YOUR DECISION</span>
        <span className={`status status-${review.status.replace(/ /g,"-")}`}>{review.status==="identify"?"Potential concern":review.status==="clarify"?"More context needed":"No clear bias"}</span></div>
      <p>{review.decision_summary}</p>
    </div>
    {review.findings.length>0 ? <div className="finding-stack">
      {review.findings.map((f,i)=><article className="finding" key={`${f.bias_id}-${i}`}>
        <div className="row-between"><h3>{f.bias_name}</h3><span className="confidence">{f.confidence} confidence</span></div>
        <p className="finding-concern">{f.concern}</p>
        <div className="evidence"><span className="small-label">EVIDENCE FROM YOUR WORDS</span><blockquote>“{f.evidence_quote}”</blockquote></div>
        <div className="alternative"><span className="small-label">A REASONABLE ALTERNATIVE</span><p>{f.alternative_explanation}</p></div>
        {!!f.sources.length && <div className="sources"><span className="small-label">RESEARCH REFERENCES</span>
          {f.sources.map(s=><a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ({s.year}) ↗</a>)}
        </div>}
      </article>)}
    </div> : <div className="neutral-card"><SvgIcon name={review.status==="clarify"?"alert":"check"} size={20}/>
      <p>{review.status==="clarify"?"There's not enough evidence to identify a specific bias yet.":"The available reasoning does not justify identifying a clear bias. This is not proof that the decision is unbiased."}</p>
    </div>}
    {review.questions.length>0 && <div className="review-section"><span className="eyebrow">QUESTIONS WORTH ASKING</span>
      <ol>{review.questions.map((q,i)=><li key={i}>{q}</li>)}</ol></div>}
    {!!review.missing_information.length && <div className="review-section"><span className="eyebrow">WHAT'S MISSING</span>
      <ul>{review.missing_information.map((q,i)=><li key={i}>{q}</li>)}</ul></div>}
    <div className="review-section next-step"><span className="eyebrow">RECOMMENDED NEXT STEP</span><p>{review.next_step}</p></div>
    <div className="disclaimer"><SvgIcon name="shield" size={18}/><div><strong>A review, not a verdict</strong><p>{review.limitations || "Second Thought examines the information provided; it cannot establish what you should decide."}</p></div></div>
    {review.validation.rejected_findings>0 && <p className="validation-note">Safety checks removed {review.validation.rejected_findings} unsupported finding(s). The review may be incomplete.</p>}
    <p className="meta">Powered locally by {review.meta.model} · {review.meta.retrieval_mode.replace("_"," ")} retrieval</p>
  </section>;
}

export default function Home() {
  const [decision,setDecision] = useState("");
  const [review,setReview] = useState<Review|null>(null);
  const [health,setHealth] = useState<Health|null>(null);
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);
  useEffect(()=>{fetch("/api/health",{cache:"no-store"}).then(r=>r.json()).then(setHealth).catch(()=>setHealth(null));},[]);
  const analyze = async (event:FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(loading || decision.trim().length<20) return;
    setLoading(true);setError("");setReview(null);
    try {
      const response=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({decision:decision.trim()})});
      const data=await response.json();
      if(!response.ok) throw new Error(data?.error || "Analysis failed. Check Ollama and the RAG index.");
      setReview(data as Review);
    } catch(e){setError(e instanceof Error?e.message:"Something went wrong.");}
    finally{setLoading(false);}
  };
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark"><SvgIcon name="spark" size={19}/></div><span>Second Thought</span></div>
      <div className="header-right"><span className="privacy-label"><SvgIcon name="shield" size={15}/> Private by design</span><span className="model-label">QWEN3 · LOCAL</span></div>
    </header>
    <main className="content">
      <div className="intro"><div className="intro-kicker"><SvgIcon name="spark" size={15}/> YOUR THINKING PARTNER</div>
        <h1>Good decisions deserve<br/><em>a second thought.</em></h1>
        <p>Describe a decision you&apos;re facing. We&apos;ll examine the reasoning behind it, question assumptions, and help you see what you might be overlooking.</p>
      </div>
      <div className="main-grid">
        <section className="input-panel">
          <div className="panel-header"><div><span className="eyebrow">01 / YOUR DECISION</span><h2>What are you deciding?</h2></div></div>
          <form onSubmit={analyze}>
            <label className="visually-hidden" htmlFor="decision">Describe your business decision and the reasoning behind it</label>
            <textarea id="decision" value={decision} maxLength={8000} onChange={e=>setDecision(e.target.value)}
              placeholder="We're considering expanding into a new market. Our competitor succeeded there, so I think we should follow the same strategy..." rows={9}/>
            <div className="input-helper"><span>Explain why you believe this is the right choice.</span><span>{decision.length} / 8,000</span></div>
            <button className="submit-button" type="submit" disabled={loading || decision.trim().length<20}>
              <span>{loading?"Reviewing your reasoning…":"Review my decision"}</span>{loading?<span className="spinner"/>:<SvgIcon name="arrow" size={19}/>}
            </button>
          </form>
          {error && <div className="error"><SvgIcon name="alert" size={18}/><p>{error}</p></div>}
          <div className="example-area"><span className="eyebrow">NOT SURE WHERE TO START?</span>
            <div className="examples">{examples.map(e=><button type="button" key={e.title} onClick={()=>{setDecision(e.text);setReview(null);setError("");}}>{e.title}<SvgIcon name="arrow" size={14}/></button>)}</div>
          </div>
          <div className="readiness"><div className={`readiness-dot ${health?.status==="ready"?"ready":""}`}/>
            {health?.status==="ready"?`${health.index.chunks} knowledge chunks indexed · Models ready`:
              health===null?"Checking local model readiness…":"Setup needed: check Ollama, models, and indexing"}
            <button type="button" onClick={()=>fetch("/api/health",{cache:"no-store"}).then(r=>r.json()).then(setHealth).catch(()=>setHealth(null))} aria-label="Refresh status"><SvgIcon name="reset" size={14}/></button>
          </div>
          {health && health.status!=="ready" && <div className="setup-note">Run <code>ollama pull qwen3:4b</code>, <code>ollama pull embeddinggemma:300m</code>, then <code>npm run index</code>. See README for detailed setup.</div>}
        </section>
        <aside className="aside-panel">
          <span className="eyebrow">HOW IT WORKS</span>
          <div className="how-step"><span className="step-count">01</span><div><h3>Understand the decision</h3><p>We look at the choice, the reasoning, and the evidence you provide.</p></div></div>
          <div className="how-step"><span className="step-count">02</span><div><h3>Consult the research</h3><p>We retrieve relevant insights from eight carefully researched cognitive biases.</p></div></div>
          <div className="how-step"><span className="step-count">03</span><div><h3>Challenge, don&apos;t judge</h3><p>You get possible concerns, alternatives, and questions to think through—not a verdict.</p></div></div>
          <div className="aside-foot"><SvgIcon name="book" size={19}/><div><strong>Grounded in psychology.</strong><span>No bias is better than a made-up bias.</span></div></div>
        </aside>
      </div>
      {loading && <div className="loading-panel" role="status"><div className="spinner dark"/><div><strong>Looking at your reasoning</strong><p>Retrieving relevant research and building a careful review. Local models may take some time.</p></div></div>}
      {review && <ReviewView review={review}/>}
    </main>
    <footer className="footer"><span>SECOND THOUGHT</span><span>Think twice. Decide better.</span><span>Local-first · Research-grounded</span></footer>
  </div>;
}
