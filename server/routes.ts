import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { debateService } from "./services/debate";
import { insertDebateSessionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Start a new debate
  app.post("/api/debates", async (req, res) => {
    try {
      const data = insertDebateSessionSchema.parse(req.body);
      const session = await debateService.startDebate(data.topic, data.rounds, data.mode);
      res.json(session);
    } catch (error: any) {
      console.error("Error starting debate:", error);
      res.status(400).json({ 
        error: "Failed to start debate", 
        message: error.message 
      });
    }
  });

  // Get debate status
  app.get("/api/debates/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const status = await debateService.getDebateStatus(sessionId);
      res.json(status);
    } catch (error: any) {
      console.error("Error getting debate status:", error);
      res.status(404).json({ 
        error: "Debate not found", 
        message: error.message 
      });
    }
  });

  // Server-sent events stream for real-time updates
  app.get("/api/debates/:sessionId/stream", (req, res) => {
    const { sessionId } = req.params;
    
    // Set up SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Send initial connection confirmation
    res.write(`data: ${JSON.stringify({ type: 'connected', sessionId })}\n\n`);

    // Subscribe to debate events
    debateService.subscribeToSession(sessionId, (event) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    });

    // Handle client disconnect
    req.on('close', () => {
      debateService.unsubscribeFromSession(sessionId);
    });

    req.on('aborted', () => {
      debateService.unsubscribeFromSession(sessionId);
    });
  });

  // List recent debates
  app.get("/api/debates", async (req, res) => {
    try {
      const sessions = await storage.listDebateSessions();
      res.json(sessions);
    } catch (error: any) {
      console.error("Error listing debates:", error);
      res.status(500).json({ 
        error: "Failed to list debates", 
        message: error.message 
      });
    }
  });

  // Get debate messages
  app.get("/api/debates/:sessionId/messages", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages = await storage.getDebateMessages(sessionId);
      res.json(messages);
    } catch (error: any) {
      console.error("Error getting messages:", error);
      res.status(404).json({ 
        error: "Messages not found", 
        message: error.message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
