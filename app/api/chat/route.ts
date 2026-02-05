// app/api/chat/route.ts

import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { PROJECT_CONTEXT } from "@/lib/context-pack";

/**
 * PulsePM Chat API
 * - Uses Context Pack (RAG-lite)
 * - Deterministic, executive-ready output
 * - Production-ready error handling
 */

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const userMessage = body?.message;

        if (!userMessage || typeof userMessage !== "string") {
            return NextResponse.json(
                { error: "Invalid message" },
                { status: 400 }
            );
        }

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            temperature: 0.2,
            messages: [
                {
                    role: "system",
                    content: `
You are PulsePM, an AI Project Management assistant.

Context:
${PROJECT_CONTEXT}

STRICT OUTPUT FORMAT (ALWAYS follow this):

Progress:
- bullet points

Risks:
- bullet points (or "None identified")

Next Steps:
- bullet points

Rules:
- Be concise, professional, and executive-ready
- Do NOT invent facts
- Do NOT add extra sections
- If information is missing, state it clearly
          `.trim(),
                },
                {
                    role: "user",
                    content: userMessage,
                },
            ],
        });

        const answer =
            completion.choices[0]?.message?.content ??
            "Unable to generate status update.";

        return NextResponse.json({ reply: answer });
    } catch (err: any) {
        console.error("PulsePM API error:", err);

        const status = err?.status ?? 500;

        if (status === 401) {
            return NextResponse.json(
                { error: "Authentication failed. Check OPENAI_API_KEY." },
                { status: 401 }
            );
        }

        if (status === 429) {
            return NextResponse.json(
                {
                    error:
                        "Quota exceeded (429). Enable billing / add credits in OpenAI Platform, then retry.",
                },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
