import { serve } from "@hono/node-server";
import { loadEnv } from "@codepilot/shared";
import { createApp } from "./app";

const env = loadEnv();
const app = createApp({ webhookSecret: env.GITHUB_WEBHOOK_SECRET });
const port = Number(process.env.PORT ?? 3001);

serve({ fetch: app.fetch, port }, () => {
  console.log(`API is listening on PORT ${port}`);
});
