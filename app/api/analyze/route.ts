import { NextResponse } from "next/server";
import { z } from "zod";
import { reviewDecision } from "@/lib/review";

export const runtime = "nodejs";

const inputSchema = z
  .object({
    decision: z.string().trim().min(20).max(8000),
  })
  .strict();

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Send a JSON object containing your decision." },
      { status: 400 },
    );
  }

  const input = inputSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json(
      { error: "Enter a decision between 20 and 8,000 characters." },
      { status: 400 },
    );
  }

  try {
    const review = await reviewDecision(input.data.decision);
    return NextResponse.json(review, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Review failed:", error);
    const message =
      error instanceof Error
        ? error.message
        : "The review could not be completed.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
