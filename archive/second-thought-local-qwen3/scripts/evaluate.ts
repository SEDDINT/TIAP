/** Reproducible live evaluation: uses actual embeddings and the model API. */
import fs from "node:fs";
import path from "node:path";
import { analyzeDecision, type AnalysisResult, type AnalysisMode } from "../src/lib/rag/analyze";

type Scenario = {
  id:string; group:string; primary_test_bias:string; user_decision_statement:string;
  expected_bias_labels:string[]; expected_behavior:"identify"|"clarify"|"no clear bias";
};
const fmt = (n:number) => Number.isFinite(n) ? Number(n.toFixed(4)) : null;
const ratio = (a:number,b:number) => b ? a/b : 0;
const setEqual=(a:string[],b:string[]) => a.length === b.length && a.every(x=>b.includes(x));

async function main(){
  const args=process.argv.slice(2);
  const value=(name:string,defaultValue:string)=>{
    const i=args.indexOf(name);return i<0?defaultValue:(args[i+1]||defaultValue);
  };
  const mode=value("--mode","guarded") as AnalysisMode;
  if (mode!=="guarded"&&mode!=="baseline") throw new Error("--mode must be baseline or guarded");
  const limit=Number(value("--limit","48"));
  if (!Number.isInteger(limit)||limit<1||limit>48) throw new Error("--limit 1..48");
  const input=JSON.parse(fs.readFileSync(path.join("knowledge","evaluation","scenarios.json"),"utf8"));
  const scenarios=(input.scenarios as Scenario[]).slice(0,limit);
  const records:{id:string;group:string;expected:string[];predicted:string[];expected_behavior:string;
    predicted_behavior:string;rejected_findings:number;error:string|null;review:AnalysisResult|null}[]=[];
  for (const [i,s] of scenarios.entries()){
    try {
      const review=await analyzeDecision(s.user_decision_statement,mode);
      records.push({id:s.id,group:s.group,expected:s.expected_bias_labels,
        predicted:review.findings.map(f=>f.bias_id),expected_behavior:s.expected_behavior,
        predicted_behavior:review.status,rejected_findings:review.validation.rejected_findings,
        error:null,review});
      console.log(`[${i+1}/${scenarios.length}] ${s.id}: ${review.status}`);
    }catch(e){
      records.push({id:s.id,group:s.group,expected:s.expected_bias_labels,predicted:[],
        expected_behavior:s.expected_behavior,predicted_behavior:"error",rejected_findings:0,
        error:e instanceof Error?e.message:String(e),review:null});
      console.error(`[${i+1}/${scenarios.length}] ${s.id}: ERROR`);
    }
  }
  const completed=records.filter(r=>!r.error);
  // Exclude ambiguous cases from label precision/recall, as specified by the knowledge base.
  const scored=completed.filter(r=>r.group!=="ambiguous");
  let tp=0,fp=0,fn=0;
  for(const r of scored){
    const expected=new Set(r.expected); const pred=new Set(r.predicted);
    for(const label of pred){if(expected.has(label))tp++;else fp++;}
    for(const label of expected) if(!pred.has(label))fn++;
  }
  const p=ratio(tp,tp+fp),recall=ratio(tp,tp+fn);
  const group=(group:string)=>completed.filter(r=>r.group===group);
  const neg=group("negative"), amb=group("ambiguous");
  const hardZero=group("hard_negative_or_overlap").filter(r=>r.expected.length===0);
  const metrics={
    dataset_id:input.dataset_id,mode,requested:scenarios.length,completed:completed.length,
    errors:records.filter(r=>r.error).length,
    nonambiguous_label_metrics:{count:scored.length,tp,fp,fn,
      precision:fmt(p),recall:fmt(recall),f1:fmt(ratio(2*p*recall,p+recall)),
      exact_match_accuracy:fmt(ratio(scored.filter(r=>setEqual(r.expected,r.predicted)).length,scored.length))},
    ordinary_positive_exact_match:{correct:group("positive").filter(r=>setEqual(r.expected,r.predicted)).length,total:group("positive").length},
    hard_challenge_exact_match:{correct:group("hard_negative_or_overlap").filter(r=>setEqual(r.expected,r.predicted)).length,total:group("hard_negative_or_overlap").length},
    ordinary_negative_false_positive:{count:neg.filter(r=>r.predicted.length>0).length,total:neg.length},
    hard_zero_label_false_positive:{count:hardZero.filter(r=>r.predicted.length>0).length,total:hardZero.length},
    ambiguous_question_rate:{count:amb.filter(r=>r.predicted_behavior==="clarify"&&!!r.review?.questions.length).length,total:amb.length},
    ambiguous_unsupported_asserted_label:{count:amb.filter(r=>r.predicted.length>0).length,total:amb.length},
    rejected_findings:completed.reduce((acc,r)=>acc+r.rejected_findings,0),
    synthetic_dataset_warning:"Not a validated benchmark; do not claim generalization from this set."
  };
  const base=value("--out",path.join("evaluation-results",mode));
  fs.mkdirSync(path.dirname(base),{recursive:true});
  fs.writeFileSync(`${base}.json`,JSON.stringify({metrics,records},null,2));
  const escapeCsv=(v:unknown)=>`"${String(v??"").replace(/"/g,'""')}"`;
  const rows=[["id","group","expected","predicted","expected_behavior","predicted_behavior","rejected_findings","error"].join(",")];
  for(const r of records) rows.push([r.id,r.group,r.expected.join(";"),r.predicted.join(";"),r.expected_behavior,r.predicted_behavior,r.rejected_findings,r.error].map(escapeCsv).join(","));
  fs.writeFileSync(`${base}.csv`,rows.join("\n")+"\n");
  console.log(JSON.stringify(metrics,null,2));
  if(metrics.errors) process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1;});
