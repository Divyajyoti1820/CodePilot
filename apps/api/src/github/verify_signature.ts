import { createHmac, timingSafeEqual } from "node:crypto";

const PREFIX = "sha256=";

export function verifySignature(secret: string, rawBody: string, header: string | undefined): boolean{
  if (!header || !header.startsWith(PREFIX)) {
    return false;
  }

  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const received = Buffer.from(header.slice(PREFIX.length), "hex");

  return received.length === expected.length && timingSafeEqual(received, expected);
}