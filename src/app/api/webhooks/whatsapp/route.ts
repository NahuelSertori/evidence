import { getBot } from "@/lib/bot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  return getBot().webhooks.whatsapp(request);
}

export async function POST(request: Request) {
  return getBot().webhooks.whatsapp(request);
}
