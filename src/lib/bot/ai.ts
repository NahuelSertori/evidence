import { generateText, stepCountIs } from "ai";
import { google } from "@ai-sdk/google";
import { pmTools } from "@/lib/ai/tools";
import { systemPrompt } from "@/lib/ai/system-prompt";

export async function answer(prompt: string, channel: "whatsapp" | "web" = "whatsapp"): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const weekday = new Date().toLocaleDateString("es-AR", { weekday: "long" });
  const channelHint =
    channel === "whatsapp"
      ? "Estás respondiendo en WhatsApp. Usá sintaxis de WhatsApp para formato: *negrita*, _itálica_, ~tachado~. No uses bloques de código a menos que sea necesario."
      : "Estás respondiendo en el chat web.";

  const result = await generateText({
    model: google("gemini-2.5-flash"),
    system: `${systemPrompt}\n\nHoy es ${weekday} ${today}.\n${channelHint}`,
    prompt,
    tools: pmTools,
    stopWhen: stepCountIs(5),
  });

  return result.text.trim() || "Listo.";
}
