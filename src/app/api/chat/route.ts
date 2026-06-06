import { convertToModelMessages, stepCountIs, streamText, type UIMessage } from "ai";
import { google } from "@ai-sdk/google";
import { pmTools } from "@/lib/ai/tools";
import { systemPrompt } from "@/lib/ai/system-prompt";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const today = new Date().toISOString().slice(0, 10);
  const weekday = new Date().toLocaleDateString("es-AR", { weekday: "long" });

  const result = streamText({
    model: google("gemini-2.5-flash"),
    system: `${systemPrompt}\n\nHoy es ${weekday} ${today}.`,
    messages: await convertToModelMessages(messages),
    tools: pmTools,
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}
