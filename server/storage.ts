import { type User, type InsertUser, type DebateSession, type InsertDebateSession, type DebateMessage, type InsertDebateMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Debate session methods
  createDebateSession(session: InsertDebateSession): Promise<DebateSession>;
  getDebateSession(id: string): Promise<DebateSession | undefined>;
  updateDebateSession(id: string, updates: Partial<DebateSession>): Promise<DebateSession | undefined>;
  listDebateSessions(): Promise<DebateSession[]>;
  
  // Debate message methods
  createDebateMessage(message: InsertDebateMessage): Promise<DebateMessage>;
  getDebateMessages(sessionId: string): Promise<DebateMessage[]>;
  getLatestMessages(sessionId: string, limit: number): Promise<DebateMessage[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private debateSessions: Map<string, DebateSession>;
  private debateMessages: Map<string, DebateMessage>;

  constructor() {
    this.users = new Map();
    this.debateSessions = new Map();
    this.debateMessages = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createDebateSession(insertSession: InsertDebateSession): Promise<DebateSession> {
    const id = randomUUID();
    const session: DebateSession = {
      ...insertSession,
      id,
      status: "pending",
      currentRound: 1,
      mode: insertSession.mode || "formal",
      rounds: insertSession.rounds || 3,
      createdAt: new Date(),
      completedAt: null,
      scores: {},
      finalJudgment: null,
    };
    this.debateSessions.set(id, session);
    return session;
  }

  async getDebateSession(id: string): Promise<DebateSession | undefined> {
    return this.debateSessions.get(id);
  }

  async updateDebateSession(id: string, updates: Partial<DebateSession>): Promise<DebateSession | undefined> {
    const session = this.debateSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.debateSessions.set(id, updatedSession);
    return updatedSession;
  }

  async listDebateSessions(): Promise<DebateSession[]> {
    return Array.from(this.debateSessions.values()).sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
    );
  }

  async createDebateMessage(insertMessage: InsertDebateMessage): Promise<DebateMessage> {
    const id = randomUUID();
    const message: DebateMessage = {
      ...insertMessage,
      id,
      timestamp: new Date(),
      metadata: insertMessage.metadata || {},
    };
    this.debateMessages.set(id, message);
    return message;
  }

  async getDebateMessages(sessionId: string): Promise<DebateMessage[]> {
    return Array.from(this.debateMessages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => (a.timestamp?.getTime() ?? 0) - (b.timestamp?.getTime() ?? 0));
  }

  async getLatestMessages(sessionId: string, limit: number): Promise<DebateMessage[]> {
    const messages = await this.getDebateMessages(sessionId);
    return messages.slice(-limit);
  }
}

export const storage = new MemStorage();
