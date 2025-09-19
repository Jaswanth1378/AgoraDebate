import { useState, useCallback } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { DebateSession, DebateMessage, JudgmentResult, DebateEvent } from '@/types/debate';
import { useSSE } from './use-sse';
import { useToast } from './use-toast';

interface StartDebateParams {
  topic: string;
  rounds: number;
  mode: string;
}

export function useDebate() {
  const [currentSession, setCurrentSession] = useState<DebateSession | null>(null);
  const [messages, setMessages] = useState<DebateMessage[]>([]);
  const [currentJudgment, setCurrentJudgment] = useState<JudgmentResult | null>(null);
  const [isTyping, setIsTyping] = useState<{agent: string, typing: boolean} | null>(null);
  const { toast } = useToast();

  const handleDebateEvent = useCallback((event: DebateEvent) => {
    switch (event.type) {
      case 'connected':
        console.log('Connected to debate stream');
        break;
      
      case 'message':
        if (event.data.typing) {
          setIsTyping({ agent: event.data.agent, typing: true });
        } else {
          setIsTyping(null);
          setMessages(prev => [...prev, {
            ...event.data,
            timestamp: new Date(event.data.timestamp)
          }]);
        }
        break;
      
      case 'status':
        if (event.data.currentRound) {
          setCurrentSession(prev => prev ? {
            ...prev,
            currentRound: event.data.currentRound,
            status: 'active'
          } : null);
        }
        break;
      
      case 'judgment':
        setCurrentJudgment(event.data);
        setCurrentSession(prev => prev ? {
          ...prev,
          scores: event.data.scores
        } : null);
        break;
      
      case 'complete':
        setCurrentSession(prev => prev ? {
          ...prev,
          status: 'completed',
          scores: event.data.scores,
          finalJudgment: event.data.analysis
        } : null);
        toast({
          title: "Debate Complete",
          description: `Winner: ${event.data.winner}`,
        });
        break;
      
      case 'error':
        toast({
          title: "Debate Error",
          description: event.data.error,
          variant: "destructive"
        });
        setCurrentSession(prev => prev ? {
          ...prev,
          status: 'error'
        } : null);
        break;
    }
  }, [toast]);

  const { isConnected } = useSSE(currentSession?.id || null, handleDebateEvent);

  const startDebateMutation = useMutation({
    mutationFn: async (params: StartDebateParams): Promise<DebateSession> => {
      const response = await apiRequest('POST', '/api/debates', params);
      return response.json();
    },
    onSuccess: (session) => {
      setCurrentSession(session);
      setMessages([]);
      setCurrentJudgment(null);
      setIsTyping(null);
      toast({
        title: "Debate Started",
        description: "AI agents are preparing their arguments...",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Start Debate",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const { data: recentSessions } = useQuery({
    queryKey: ['/api/debates'],
    enabled: !currentSession
  });

  const startDebate = (topic: string, rounds: number = 3, mode: string = 'formal') => {
    startDebateMutation.mutate({ topic, rounds, mode });
  };

  const stopDebate = () => {
    setCurrentSession(null);
    setMessages([]);
    setCurrentJudgment(null);
    setIsTyping(null);
  };

  return {
    currentSession,
    messages,
    currentJudgment,
    isTyping,
    isConnected,
    recentSessions: Array.isArray(recentSessions) ? recentSessions : [],
    startDebate,
    stopDebate,
    isStarting: startDebateMutation.isPending,
  };
}
