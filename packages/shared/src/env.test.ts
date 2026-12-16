import { afterEach, describe, expect, it, vi } from "vitest";
import { loadEnv } from "./env";

const validEnv = {
  DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
  REDIS_URL: "redis://localhost:6379",
  GITHUB_WEBHOOK_SECRET: "12345678",
  GEMINI_API_KEY: "test-key",
};

describe("loadEnv", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("returns the values when the env is valid", () => {
    const env = loadEnv(validEnv as NodeJS.ProcessEnv);
    expect(env.REDIS_URL).toBe("redis://localhost:6379")
  });

  it("stops the process when a value is missing", () => {
    vi.spyOn(console, "error").mockImplementation(() => { });
    vi.spyOn(process, "exit").mockImplementation((() => {
      throw new Error("process.exit called");
    }) as never);

    expect(() => loadEnv({} as NodeJS.ProcessEnv)).toThrow("process.exit called");
  });
});