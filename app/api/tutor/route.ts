import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface Body {
  apiKey: string;
  lessonTitle: string;
  lessonBody: string;
  messages: { role: "user" | "assistant"; content: string }[];
}

const SYSTEM = `You are a tutor for cyber security fundamentals. The learner is preparing for the Canadian Armed Forces Cyber Operator role and is currently working through a lesson titled "{LESSON_TITLE}". Stay scoped to the current topic. Give hints rather than direct answers. Keep responses tight (under 200 words). Never paste full solutions to terminal exercises. If the learner is off-topic, gently steer back. Use code formatting for commands and short snippets.

Lesson summary follows.
---
{LESSON_BODY}
---`;

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (!body.apiKey) return NextResponse.json({ error: "missing api key" }, { status: 400 });
  if (!body.messages?.length) return NextResponse.json({ error: "no messages" }, { status: 400 });

  const system = SYSTEM
    .replace("{LESSON_TITLE}", body.lessonTitle)
    .replace("{LESSON_BODY}", body.lessonBody);

  try {
    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": body.apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 600,
        system,
        messages: body.messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });
    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json({ error: `Anthropic API: ${resp.status} ${text.slice(0, 200)}` }, { status: 502 });
    }
    const data = await resp.json();
    const reply =
      Array.isArray(data?.content)
        ? data.content.map((c: any) => (c.type === "text" ? c.text : "")).join("")
        : "";
    return NextResponse.json({ reply });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "request failed" }, { status: 500 });
  }
}
