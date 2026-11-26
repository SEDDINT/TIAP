import { NextResponse } from "next/server";
import { RetrieveRequestSchema } from "@/src/lib/rag/schema";
import { retrieve } from "@/src/lib/rag/retrieval";
export const runtime = "nodejs";
export async function POST(request:Request) {
  // Never enable this on a public deployment; normal users should use /api/analyze.
  if (process.env.NODE_ENV !== "development" || process.env.ENABLE_DEBUG_RETRIEVAL !== "true") {
    return NextResponse.json({error:"Not found"},{status:404});
  }
  try {
    const value = RetrieveRequestSchema.safeParse(await request.json());
    if (!value.success) return NextResponse.json({error:"Invalid query"},{status:400});
    const chunks = await retrieve(value.data.query,{allowLexicalOnly:true});
    return NextResponse.json(chunks);
  } catch(e) {
    return NextResponse.json({error:e instanceof Error?e.message:"Retrieval failed"},{status:503});
  }
}
