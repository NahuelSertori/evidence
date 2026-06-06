import {
  ConnectionCard,
  type CredentialField,
} from "@/components/admin/ConnectionCard";
import { listIntegrations, type Provider } from "@/lib/db/integrations";

export const dynamic = "force-dynamic";

interface ProviderDef {
  provider: Provider;
  name: string;
  description: string;
  emoji: string;
  fields: CredentialField[];
}

const PROVIDERS: ProviderDef[] = [
  {
    provider: "whatsapp",
    name: "WhatsApp Business",
    description:
      "El bot recibe mensajes en este número y responde con el lenguaje natural de tu equipo.",
    emoji: "💬",
    fields: [
      {
        key: "phone_number_id",
        label: "Phone Number ID",
        placeholder: "1234567890",
        helper: "Desde Meta → WhatsApp → API Setup.",
      },
      {
        key: "access_token",
        label: "Access Token",
        placeholder: "EAA…",
        type: "password",
        helper: "System User token recomendado para producción.",
      },
      {
        key: "verify_token",
        label: "Verify Token",
        placeholder: "un-string-secreto",
        type: "password",
      },
    ],
  },
  {
    provider: "trello",
    name: "Trello",
    description:
      "El bot puede crear y mover tarjetas en tus tableros desde la conversación.",
    emoji: "📌",
    fields: [
      {
        key: "api_key",
        label: "API Key",
        helper: "Desde trello.com/power-ups/admin → API Key.",
      },
      {
        key: "token",
        label: "Token",
        type: "password",
        helper: "Token con scope read/write sobre los boards.",
      },
      {
        key: "board_id",
        label: "Tablero predeterminado",
        placeholder: "ID, nombre, shortLink o URL",
        helper:
          "Opcional. Evita que el agente pregunte qué tablero usar cuando hay varios.",
        required: false,
      },
    ],
  },
  {
    provider: "asana",
    name: "Asana",
    description:
      "Sincroniza tareas con un proyecto de Asana cuando el equipo ya lo usa.",
    emoji: "📋",
    fields: [
      {
        key: "pat",
        label: "Personal Access Token",
        type: "password",
        helper: "asana.com/0/my-apps",
      },
      {
        key: "workspace_id",
        label: "Workspace ID",
        placeholder: "1200000000000000",
      },
    ],
  },
  {
    provider: "slack",
    name: "Slack",
    description:
      "Espejá las tareas del bot en un canal de Slack para que todo el equipo vea el estado.",
    emoji: "🔔",
    fields: [
      {
        key: "webhook_url",
        label: "Incoming Webhook URL",
        placeholder: "https://hooks.slack.com/services/…",
        type: "password",
      },
    ],
  },
];

export default async function ConnectionsPage() {
  const integrations = await listIntegrations().catch(() => []);
  const connectedMap = new Map(integrations.map((i) => [i.provider, i]));
  const trelloFromEnvironment = Boolean(
    process.env.TRELLO_API_KEY && process.env.TRELLO_TOKEN,
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Conexiones
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Pegá las credenciales una vez. El bot las usa automáticamente cuando
          el equipo le pide algo que toque ese servicio.
        </p>
      </header>

      <section className="grid sm:grid-cols-2 gap-3">
        {PROVIDERS.map((p) => {
          const conn = connectedMap.get(p.provider);
          const managedByEnvironment =
            p.provider === "trello" && trelloFromEnvironment;
          return (
            <ConnectionCard
              key={p.provider}
              provider={p.provider}
              name={p.name}
              description={p.description}
              emoji={p.emoji}
              fields={p.fields}
              connected={managedByEnvironment || !!conn}
              connectedAt={conn?.connected_at}
              managedByEnvironment={managedByEnvironment}
            />
          );
        })}
      </section>
    </div>
  );
}
