import { NextResponse } from "next/server";
import { AnalyzeRequestSchema } from "@/src/lib/rag/schema";
import { analyzeDecision } from "@/src/lib/rag/analyze";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length") || "0") > 16000) {
      return NextResponse.json({error:"Request body too large"},{status:413});
    }
    const input = AnalyzeRequestSchema.safeParse(await request.json());
    if (!input.success) return NextResponse.json({error:"Invalid decision input",details:input.error.flatten()}, {status:400});
    const result = await analyzeDecision(input.data.decision, "guarded");
    return NextResponse.json(result,{headers:{"Cache-Control":"no-store"}});
  } catch (err) {
    console.error("Analysis failed:", err);
    return NextResponse.json({error:"Analysis is temporarily unavailable; verify local Ollama, downloaded models, and the index configuration."},{status:503});
  }
}
