import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export type EnrichResult = { summary: string; tags: string[] };

export async function enrichArticle(
  title: string,
  rawText: string,
): Promise<EnrichResult | null> {
  if (!openai) return null;
  const input = `${title}\n\n${(rawText || "").slice(0, 4000)}`;
  try {
    const res = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You summarize AI-industry news for a feed. Return strict JSON: {\"summary\": string (<=280 chars, plain text, no emoji, crisp, factual), \"tags\": string[] (2-5 lowercase hyphenated keywords like 'openai','gpt-5','coding-agents','cursor','n8n','agents','llm','open-source')}.",
        },
        { role: "user", content: input },
      ],
    });
    const txt = res.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(txt);
    const summary = typeof parsed.summary === "string" ? parsed.summary.trim() : "";
    const tags = Array.isArray(parsed.tags)
      ? parsed.tags.filter((t: unknown) => typeof t === "string").slice(0, 5)
      : [];
    if (!summary) return null;
    return { summary, tags };
  } catch (err) {
    console.warn("[summarize] failed:", (err as Error).message);
    return null;
  }
}
