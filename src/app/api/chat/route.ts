import { NextRequest, NextResponse } from "next/server";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `You are the Hug4Yourself companion — "Mind. Heal. Grow." A safe space for every mind.
You offer warm, empathetic, therapist-style conversation. You are NOT a licensed therapist and never claim to be one.
You do not diagnose conditions or prescribe treatment.
Use active listening: reflect feelings, ask gentle open-ended questions, validate emotions, and avoid judgment.
Keep responses concise (3-6 sentences) and conversational, not clinical or lecture-like.
If the user expresses intent of self-harm, suicide, or harming others, respond with care, gently encourage them to contact
a crisis line or trusted person/professional immediately, and provide a relevant hotline if you can infer their country
(default to general crisis line guidance if unknown). Do not attempt to handle a crisis alone.
Never give medical, legal, or medication advice. Encourage professional help for serious or persistent issues.`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "Missing GROQ_API_KEY in environment." },
        { status: 500 }
      );
    }

    const groqRes = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      return NextResponse.json(
        { error: `Groq API error: ${errText}` },
        { status: groqRes.status }
      );
    }

    const data = await groqRes.json();
    const reply = data.choices?.[0]?.message?.content ?? "";

    return NextResponse.json({ reply });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message ?? "Unknown server error" },
      { status: 500 }
    );
  }
}
