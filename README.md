This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Integración con Trello

1. Creá o elegí un Power-Up en [Trello Power-Up Admin](https://trello.com/power-ups/admin) y generá una API Key.
2. Generá un token con permisos `read,write`. El token debe mantenerse secreto.
3. Configurá `TRELLO_API_KEY` y `TRELLO_TOKEN` en el `.env` ubicado en la raíz
   del repositorio. El proyecto también admite cargarlas desde
   `/admin/connections`.
4. Opcionalmente configurá `TRELLO_BOARD_ID` con el ID, nombre, shortLink o URL
   del tablero predeterminado.

Las variables de entorno tienen prioridad sobre las credenciales guardadas en
Supabase. Después de modificarlas, reiniciá `pnpm dev`.

La conexión se valida contra la API de Trello antes de guardarse. Una vez
conectada, el agente puede:

- listar tableros, listas/columnas y etiquetas;
- listar tarjetas por categoría o persona;
- contar tarjetas abiertas asignadas a una persona;
- crear tarjetas, asignarlas, elegir la lista, agregar etiquetas y vencimiento.

Ejemplos:

```text
¿Qué categorías hay en el tablero Operaciones?
Listá las tareas de la categoría Administración.
¿Cuántas tareas tiene Ana en Trello?
Creá "Preparar informe mensual" para Ana en Pendiente, vence el 2026-06-12.
```

La implementación usa la
[autorización oficial](https://developer.atlassian.com/cloud/trello/guides/rest-api/authorization/)
y los recursos REST de
[boards](https://developer.atlassian.com/cloud/trello/rest/api-group-boards/),
[lists](https://developer.atlassian.com/cloud/trello/rest/api-group-lists/) y
[cards](https://developer.atlassian.com/cloud/trello/rest/api-group-cards/).

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
