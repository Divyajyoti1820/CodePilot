import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url(),
  REDIS_URL: z.string().min(1),
  GITHUB_WEBHOOK_SECRET: z.string().min(8),
  GEMINI_API_KEY: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env{
  const result = envSchema.safeParse(source);
  if (!result.success) {
    console.error("Invalid environment:\n" + z.prettifyError(result.error));
    process.exit(1);
  }
  return result.data;
}
