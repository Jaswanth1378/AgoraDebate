import { storage } from "../storage";
import { openaiService } from "./openai";
import { getAgentPersona } from "./agents";
import { DebateSession, DebateMessage } from "@shared/schema";

export interface DebateEvent {
  type: 'message' | 'status' | 'judgment' | 'complete' | 'error';
  data: any;
  sessionId: string;
}

export class DebateService {
  private eventStreams = new Map<string, (event: DebateEvent) => void>();

  subscribeToSession(sessionId: string, callback: (event: DebateEvent) => void) {
    this.eventStreams.set(sessionId, callback);
  }

  unsubscribeFromSession(sessionId: string) {
    this.eventStreams.delete(sessionId);
  }

  private emitEvent(sessionId: string, event: DebateEvent) {
    const callback = this.eventStreams.get(sessionId);
    if (callback) {
      callback(event);
    }
  }

  async startDebate(topic: string, rounds: number = 3, mode: string = "formal"): Promise<DebateSession> {
    try {
      // Create session
      const session = await storage.createDebateSession({
        topic,
        rounds,
        mode
      });

      // Update status to active
      const activeSession = await storage.updateDebateSession(session.id, {
        status: "active"
      });

      if (!activeSession) {
        throw new Error("Failed to activate session");
      }

      // Start the debate process asynchronously
      this.runDebate(activeSession.id).catch(error => {
        console.error("Debate error:", error);
        this.emitEvent(activeSession.id, {
          type: 'error',
          data: { error: error.message },
          sessionId: activeSession.id
        });
      });

      return activeSession;
    } catch (error) {
      console.error("Error starting debate:", error);
      throw new Error("Failed to start debate");
    }
  }

  private async runDebate(sessionId: string) {
    const session = await storage.getDebateSession(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    this.emitEvent(sessionId, {
      type: 'status',
      data: { status: 'active', message: 'Debate started' },
      sessionId
    });

    try {
      // Run debate rounds
      for (let round = 1; round <= session.rounds; round++) {
        await storage.updateDebateSession(sessionId, { currentRound: round });

        this.emitEvent(sessionId, {
          type: 'status',
          data: { 
            status: 'round_started', 
            message: `Round ${round} started`,
            currentRound: round 
          },
          sessionId
        });

        // Get previous messages for context
        const previousMessages = await storage.getDebateMessages(sessionId);
        const contextMessages = previousMessages.map(msg => `${msg.agent}: ${msg.content}`);

        // Scientist's turn
        await this.generateAgentMessage(sessionId, "scientist", session.topic, contextMessages, round);
        
        // Small delay for realism
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Philosopher's turn
        const updatedMessages = await storage.getDebateMessages(sessionId);
        const updatedContext = updatedMessages.map(msg => `${msg.agent}: ${msg.content}`);
        await this.generateAgentMessage(sessionId, "philosopher", session.topic, updatedContext, round);

        // Judge the round
        await this.judgeRound(sessionId, round);

        // Delay between rounds
        if (round < session.rounds) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }

      // Complete the debate
      await this.completeDebate(sessionId);

    } catch (error) {
      console.error("Error running debate:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      await storage.updateDebateSession(sessionId, { status: "error" });
      this.emitEvent(sessionId, {
        type: 'error',
        data: { error: errorMessage },
        sessionId
      });
    }
  }

  private async generateAgentMessage(
    sessionId: string,
    agent: string,
    topic: string,
    context: string[],
    round: number
  ) {
    // Emit typing indicator
    this.emitEvent(sessionId, {
      type: 'message',
      data: { agent, typing: true },
      sessionId
    });

    const persona = getAgentPersona(agent);
    const content = await openaiService.generateAgentResponse(persona, topic, context, round);

    // Save message
    const message = await storage.createDebateMessage({
      sessionId,
      agent,
      content,
      round
    });

    // Emit actual message
    this.emitEvent(sessionId, {
      type: 'message',
      data: { 
        ...message,
        typing: false,
        persona: persona.name
      },
      sessionId
    });
  }

  private async judgeRound(sessionId: string, round: number) {
    const messages = await storage.getDebateMessages(sessionId);
    const session = await storage.getDebateSession(sessionId);
    
    if (!session) return;

    const judgment = await openaiService.judgeDebate(
      session.topic,
      messages.map(msg => ({
        agent: msg.agent,
        content: msg.content,
        round: msg.round
      })),
      round
    );

    // Update session scores
    await storage.updateDebateSession(sessionId, {
      scores: judgment.scores
    });

    // Emit judgment
    this.emitEvent(sessionId, {
      type: 'judgment',
      data: {
        round,
        ...judgment
      },
      sessionId
    });
  }

  private async completeDebate(sessionId: string) {
    const messages = await storage.getDebateMessages(sessionId);
    const session = await storage.getDebateSession(sessionId);
    
    if (!session) return;

    // Final judgment
    const finalJudgment = await openaiService.judgeDebate(
      session.topic,
      messages.map(msg => ({
        agent: msg.agent,
        content: msg.content,
        round: msg.round
      })),
      session.rounds
    );

    await storage.updateDebateSession(sessionId, {
      status: "completed",
      completedAt: new Date(),
      scores: finalJudgment.scores,
      finalJudgment: finalJudgment.analysis
    });

    this.emitEvent(sessionId, {
      type: 'complete',
      data: {
        ...finalJudgment,
        session: await storage.getDebateSession(sessionId)
      },
      sessionId
    });
  }

  async getDebateStatus(sessionId: string) {
    const session = await storage.getDebateSession(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    const messages = await storage.getDebateMessages(sessionId);
    
    return {
      session,
      messages,
      isActive: session.status === "active"
    };
  }
}

export const debateService = new DebateService();
