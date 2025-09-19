import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const debateSessions = pgTable("debate_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  topic: text("topic").notNull(),
  status: text("status").notNull().default("pending"), // pending, active, completed, error
  rounds: integer("rounds").notNull().default(3),
  currentRound: integer("current_round").notNull().default(1),
  mode: text("mode").notNull().default("formal"), // formal, casual, academic
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  scores: jsonb("scores").default({}),
  finalJudgment: text("final_judgment"),
});

export const debateMessages = pgTable("debate_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => debateSessions.id),
  agent: text("agent").notNull(), // scientist, philosopher, judge
  content: text("content").notNull(),
  round: integer("round").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata").default({}),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDebateSessionSchema = createInsertSchema(debateSessions).pick({
  topic: true,
  rounds: true,
  mode: true,
});

export const insertDebateMessageSchema = createInsertSchema(debateMessages).pick({
  sessionId: true,
  agent: true,
  content: true,
  round: true,
  metadata: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDebateSession = z.infer<typeof insertDebateSessionSchema>;
export type DebateSession = typeof debateSessions.$inferSelect;
export type InsertDebateMessage = z.infer<typeof insertDebateMessageSchema>;
export type DebateMessage = typeof debateMessages.$inferSelect;
