import { Chat } from "chat";
import { createWhatsAppAdapter } from "@chat-adapter/whatsapp";
import { createMemoryState } from "@chat-adapter/state-memory";
import { answer } from "./ai";

type WaBot = Chat<{ whatsapp: ReturnType<typeof createWhatsAppAdapter> }>;

declare global {
  // eslint-disable-next-line no-var
  var __evidenceBot: WaBot | undefined;
}

function buildBot(): WaBot {
  const bot = new Chat({
    userName: process.env.WHATSAPP_BOT_USERNAME ?? "evidence-pm",
    adapters: {
      whatsapp: createWhatsAppAdapter(),
    },
    state: createMemoryState(),
    onLockConflict: "force",
  });

  bot.onDirectMessage(async (thread, message) => {
    try {
      await thread.subscribe();
      await thread.startTyping().catch(() => {});
      const text = (message.text ?? "").trim();
      if (!text) {
        await thread.post("Mandame qué hay que coordinar 🙂");
        return;
      }
      const reply = await answer(text, "whatsapp");
      await thread.post(reply);
    } catch (err) {
      console.error("[evidence] DM error", err);
      await thread.post("Uy, algo se rompió de mi lado. Probá de nuevo en un toque.");
    }
  });

  bot.onSubscribedMessage(async (thread, message) => {
    try {
      await thread.startTyping().catch(() => {});
      const text = (message.text ?? "").trim();
      if (!text) return;
      const reply = await answer(text, "whatsapp");
      await thread.post(reply);
    } catch (err) {
      console.error("[evidence] subscribed error", err);
      await thread.post("Se cayó algo, dame un toque y probamos de nuevo.");
    }
  });

  return bot;
}

export function getBot(): WaBot {
  if (globalThis.__evidenceBot) return globalThis.__evidenceBot;
  globalThis.__evidenceBot = buildBot();
  return globalThis.__evidenceBot;
}
