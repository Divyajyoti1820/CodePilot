import { Hono } from "hono";
import { webhookRoutes } from "./routes/webhooks";

type AppDeps = { webhookSecret: string };

export function createApp(deps: AppDeps) {
  const app = new Hono();

  app.get("/health", (c) => c.json({ status: "ok" }));
  app.route("/webhooks", webhookRoutes(deps.webhookSecret));

  return app;
}