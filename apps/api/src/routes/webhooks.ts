import { Hono } from "hono";
import { z } from "zod";
import { verifySignature } from "../github/verify_signature";

const pullRequestEventSchema = z.object({
  action: z.string(),
  number: z.number().int(),
  pull_request: z.object({
    title: z.string(),
    head: z.object({ sha: z.string() }),
  }),
  repository: z.object({
    id: z.number().int(),
    full_name: z.string(),
  }),
  installation: z.object({ id: z.number().int() }),
});

const REVIEW_ACTIONS = new Set(["opened", "synchronize", "reopened"]);

export function webhookRoutes(secret: string) {
  const routes = new Hono();

  routes.post("/github", async (c) => {
    const rawBody = await c.req.text();

    if (!verifySignature(secret, rawBody, c.req.header("x-hub-signature-256"))) {
      return c.json({ error: "invalid signature" }, 401);
    }

    const event = c.req.header("x-github-event");
    const deliveryId = c.req.header("x-github-delivery");

    if (event === "ping") {
      return c.json({ ok: true });
    }

    if (event !== "pull_request") {
      return c.json({ ignored: event }, 202);
    }

    let json: unknown;

    try {
      json = JSON.parse(rawBody);
    } catch {
      return c.json({ error: "invalid json" }, 400);
    }

    const parsed = pullRequestEventSchema.safeParse(json);
    if (!parsed.success) {
      return c.json({ error: "invalid payload" }, 400);
    }

    const payload = parsed.data;
    if (!REVIEW_ACTIONS.has(payload.action)) {
      return c.json({ ignored: payload.action }, 202);
    }

    console.log(`[webhook] ${deliveryId} ${payload.repository.full_name}#${payload.number} ${payload.action}`);

    return c.json({ accepted: true, deliveryId }, 202);
  });

  return routes;
}