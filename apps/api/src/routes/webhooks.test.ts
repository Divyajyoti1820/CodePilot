import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createApp } from "../app";
import { verifySignature } from "../github/verify_signature";


const SECRET = "test-secret-123";

function sign(body: string, secret = SECRET) {
  return "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
}

const prPayload = JSON.stringify({
  action: "opened",
  number: 7,
  pull_request: { title: "Add Login", head: { sha: "abc123" } },
  repository: { id: 1, full_name: "me/repo" },
  installation: { id: 99 },
});

function post(body: string, headers: Record<string, string>) {
  const app = createApp({ webhookSecret: SECRET });
  return app.request("/webhooks/github", { method: "POST", body, headers });
}

describe("verifySignature", () => {
  it("accepts a correct signature", () => {
    expect(verifySignature(SECRET, "hello", sign("hello"))).toBe(true);
  });

  it("rejects a wrong secret", () => {
    expect(verifySignature(SECRET, "hello", sign("hello", "other"))).toBe(false);
  });

  it("rejects a changed body", () => {
    expect(verifySignature(SECRET, "hello!", sign("hello"))).toBe(false);
  });

  it("rejects a missing or malformed header", () => {
    expect(verifySignature(SECRET, "hello", undefined)).toBe(false);
    expect(verifySignature(SECRET, "hello", "sha256=zzzz")).toBe(false);
    expect(verifySignature(SECRET, "hello", "abc")).toBe(false);
  });
});

describe("POST /webhooks/github", () => {
  it("returns 401 when the signature is wrong", async () => {
    const res = await post(prPayload, {
      "x-hub-signature-256": sign(prPayload, "other"),
      "x-github-event": "pull_request",
    });
    expect(res.status).toBe(401);
  });

  it("returns 202 for a valid pull_request event", async () => {
    const res = await post(prPayload, {
      "x-hub-signature-256": sign(prPayload),
      "x-github-event": "pull_request",
      "x-github-delivery": "d-1",
    });
    expect(res.status).toBe(202);
    expect(await res.json()).toMatchObject({ accepted: true });
  });

  it("ignores events that we do not use", async () => {
    const body = JSON.stringify({ zen: "hi" });
    const res = await post(body, {
      "x-hub-signature-256": sign(body),
      "x-github-event": "issues",
    });
    expect(res.status).toBe(202);
  });

  it("returns 400 for a signed but invalid payload", async () => {
    const body = JSON.stringify({ action: "opened" });
    const res = await post(body, {
      "x-hub-signature-256": sign(body),
      "x-github-event": "pull_request",
    });
    expect(res.status).toBe(400);
  });

  it("answers the ping event", async () => {
    const body = JSON.stringify({ zen: "Keep it simple" });
    const res = await post(body, {
      "x-hub-signature-256": sign(body),
      "x-github-event": "ping",
    });
    expect(res.status).toBe(200);
  });
});