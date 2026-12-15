import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { unique } from "drizzle-orm/sqlite-core";

export const repositories = pgTable("repositories", {
  id: serial("id").primaryKey(),
  githubId: integer("github_id").notNull().unique(),
  fullName: text("full_name").notNull(),
  installationId: integer("installation_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pullRequests = pgTable(
  "pull_requests",
  {
    id: serial("id").primaryKey(),
    repositoryId: integer("repository_id")
      .notNull()
      .references(() => repositories.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    title: text("title").notNull(),
    headSha: text("head_sha").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("pr_repo_number_idx").on(t.repositoryId, t.number)],
);

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  pullRequests: integer("pull_request_id").notNull().references(() => pullRequests.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("queued"),
  summary: text("summary"),
  comments: jsonb("comments"),
  tokensUsed: integer("tokens_used"),
  durationMs: integer("duration_ms"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});