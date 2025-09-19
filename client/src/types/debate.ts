export interface AgentPersona {
  name: string;
  role: string;
  icon: string;
}

export interface DebateMessage {
  id: string;
  sessionId: string;
  agent: string;
  content: string;
  round: number;
  timestamp: Date;
  persona?: string;
  typing?: boolean;
}

export interface DebateSession {
  id: string;
  topic: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  rounds: number;
  currentRound: number;
  mode: string;
  createdAt: Date;
  completedAt?: Date;
  scores?: {
    scientist: number;
    philosopher: number;
  };
  finalJudgment?: string;
}

export interface JudgmentResult {
  round: number;
  scores: {
    scientist: number;
    philosopher: number;
  };
  analysis: string;
  winner: string;
  reasoning: string;
}

export interface DebateEvent {
  type: 'message' | 'status' | 'judgment' | 'complete' | 'error' | 'connected';
  data: any;
  sessionId: string;
}
