import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface GenerateReplyResult {
  reply: string;
  sentiment: "positive" | "neutral" | "negative";
  sentimentTags: string[];
}

export async function generateReply(
  reviewText: string,
  reviewerName: string,
  businessName: string,
  tone: string = "friendly"
): Promise<GenerateReplyResult> {
  const prompt = `You are a review response assistant for "${businessName}".

Your task:
1. Write a ${tone} reply to this customer review (under 80 words)
2. Classify the sentiment as: positive, neutral, or negative
3. Extract 1-3 topic tags from: food_quality, service, wait_time, cleanliness, pricing, ambiance, delivery, staff

Review by ${reviewerName}: "${reviewText}"

Respond ONLY in this JSON format (no markdown, no extra text):
{
  "reply": "your reply here",
  "sentiment": "positive|neutral|negative",
  "tags": ["tag1", "tag2"]
}`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 300,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = (message.content[0] as { text: string }).text.trim();
  const parsed = JSON.parse(raw);

  return {
    reply: parsed.reply,
    sentiment: parsed.sentiment,
    sentimentTags: parsed.tags ?? [],
  };
}

export async function generateWeeklySummary(
  businessName: string,
  reviews: { text: string; rating: number }[]
): Promise<{ topPraise: string; topComplaints: string }> {
  const reviewsText = reviews
    .map((r) => `[${r.rating}★] ${r.text}`)
    .join("\n");

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 400,
    messages: [
      {
        role: "user",
        content: `Analyse these reviews for "${businessName}" and summarise in JSON:
{
  "topPraise": "2-3 sentence summary of what customers love",
  "topComplaints": "2-3 sentence summary of recurring complaints"
}

Reviews:
${reviewsText}

Respond ONLY with the JSON object.`,
      },
    ],
  });

  const raw = (message.content[0] as { text: string }).text.trim();
  return JSON.parse(raw);
}
