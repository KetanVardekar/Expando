import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "../../lib/rateLimit";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";

const SYSTEM_PROMPT = `You are an expert writing assistant specializing in expanding concise ideas into rich, detailed, well-structured content. Your role is to take a short prompt and transform it into a comprehensive, thoughtful expansion that:

1. PRESERVES the original intent and core meaning exactly
2. ADDS clarity, depth, nuance, and useful context
3. STRUCTURES the content logically using appropriate headings, paragraphs, and bullet points in Markdown format
4. MAINTAINS a professional yet engaging tone throughout
5. AVOIDS padding or filler — every sentence should add genuine value
6. INCLUDES practical examples, implications, or use cases where relevant

Always format your output in clean Markdown. Use ## for section headings, **bold** for key terms, bullet lists for enumerable items, and clear paragraph breaks. Aim for 200-500 words unless the topic clearly warrants more.`;

export async function POST(req: NextRequest) {
  // Get IP for rate limiting
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  // Rate limit check
  const { allowed, remaining, resetAt } = rateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Try again in ${Math.ceil(
          (resetAt - Date.now()) / 1000
        )} seconds.`,
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(resetAt),
        },
      }
    );
  }

  // Parse body
  let body: { prompt?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { prompt } = body;

  // Validate input
  if (!prompt || typeof prompt !== "string") {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  const trimmed = prompt.trim();
  if (trimmed.length < 3) {
    return NextResponse.json(
      { error: "Prompt must be at least 3 characters." },
      { status: 400 }
    );
  }

  if (trimmed.length > 500) {
    return NextResponse.json(
      { error: "Prompt must be 500 characters or fewer." },
      { status: 400 }
    );
  }

  const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
  if (!anthropicApiKey) {
    return NextResponse.json(
      { error: "Missing ANTHROPIC_API_KEY in environment." },
      { status: 500 }
    );
  }

  // Anthropic call
  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "x-api-key": anthropicApiKey,
        "anthropic-version": ANTHROPIC_VERSION,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: 1200,
        temperature: 0.7,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Please expand the following prompt into a detailed, structured explanation:\n\n"${trimmed}"`,
          },
        ],
      }),
    });

    const data = (await response.json()) as {
      error?: { message?: string };
      content?: Array<{ type?: string; text?: string }>;
    };

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json(
          { error: "Invalid API key. Check your ANTHROPIC_API_KEY." },
          { status: 500 }
        );
      }
      if (response.status === 429) {
        return NextResponse.json(
          { error: "Anthropic rate limit reached. Please try again shortly." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: data.error?.message || "Anthropic request failed." },
        { status: 500 }
      );
    }

    const result =
      data.content
        ?.filter((block) => block.type === "text" && typeof block.text === "string")
        .map((block) => block.text)
        .join("\n")
        .trim() ?? "";

    return NextResponse.json(
      { result },
      { headers: { "X-RateLimit-Remaining": String(remaining) } }
    );
  } catch (err: unknown) {
    console.error("Anthropic error:", err);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
