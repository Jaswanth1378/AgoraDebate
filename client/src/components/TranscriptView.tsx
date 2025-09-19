import { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DebateMessage, DebateSession } from '@/types/debate';
import { Microscope, Brain, Lightbulb, ThumbsUp, Reply } from 'lucide-react';

interface TranscriptViewProps {
  session: DebateSession | null;
  messages: DebateMessage[];
  isTyping: {agent: string, typing: boolean} | null;
}

export function TranscriptView({ session, messages, isTyping }: TranscriptViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const getAgentIcon = (agent: string) => {
    switch (agent) {
      case 'scientist':
        return <Microscope className="text-white h-4 w-4" />;
      case 'philosopher':
        return <Brain className="text-white h-4 w-4" />;
      default:
        return <Lightbulb className="text-white h-4 w-4" />;
    }
  };

  const getAgentName = (agent: string) => {
    switch (agent) {
      case 'scientist':
        return 'Dr. Scientist';
      case 'philosopher':
        return 'Prof. Philosopher';
      default:
        return 'AI Judge';
    }
  };

  const getAgentStyles = (agent: string) => {
    switch (agent) {
      case 'scientist':
        return {
          avatar: 'bg-gradient-to-br from-blue-500 to-blue-700',
          name: 'text-blue-600 dark:text-blue-400',
          message: 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
        };
      case 'philosopher':
        return {
          avatar: 'bg-gradient-to-br from-purple-500 to-purple-700',
          name: 'text-purple-600 dark:text-purple-400',
          message: 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800'
        };
      default:
        return {
          avatar: 'bg-gradient-to-br from-yellow-500 to-yellow-700',
          name: 'text-yellow-600 dark:text-yellow-400',
          message: 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800'
        };
    }
  };

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <Lightbulb className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold text-muted-foreground mb-2">No Active Debate</h2>
          <p className="text-muted-foreground">Start a new debate to see the conversation unfold.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef} data-testid="transcript-view">
      {/* Debate Topic Display */}
      <div className="bg-muted/50 border border-border rounded-lg p-4 mb-6">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-accent text-accent-foreground rounded-full flex items-center justify-center">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-medium mb-1">Debate Topic</h3>
            <p className="text-muted-foreground" data-testid="debate-topic">{session.topic}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      {messages.map((message) => {
        const styles = getAgentStyles(message.agent);
        return (
          <div key={message.id} className="flex items-start space-x-3" data-testid={`message-${message.agent}`}>
            <div className={`w-10 h-10 ${styles.avatar} rounded-full flex items-center justify-center flex-shrink-0`}>
              {getAgentIcon(message.agent)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className={`font-medium ${styles.name}`}>
                  {message.persona || getAgentName(message.agent)}
                </h4>
                <span className="text-xs text-muted-foreground">
                  {message.timestamp ? new Date(message.timestamp).toLocaleTimeString() : ''}
                </span>
                {message.round && (
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                    Round {message.round}
                  </span>
                )}
              </div>
              <div className={`${styles.message} border rounded-lg p-3`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
              <div className="flex items-center space-x-2 mt-2">
                <Button variant="ghost" size="sm" className="text-xs h-auto p-1">
                  <ThumbsUp className="mr-1 h-3 w-3" />
                  Upvote
                </Button>
                <Button variant="ghost" size="sm" className="text-xs h-auto p-1">
                  <Reply className="mr-1 h-3 w-3" />
                  Context
                </Button>
              </div>
            </div>
          </div>
        );
      })}

      {/* Typing Indicator */}
      {isTyping && (
        <div className="flex items-start space-x-3 opacity-70" data-testid="typing-indicator">
          <div className={`w-10 h-10 ${getAgentStyles(isTyping.agent).avatar} rounded-full flex items-center justify-center flex-shrink-0`}>
            {getAgentIcon(isTyping.agent)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className={`font-medium ${getAgentStyles(isTyping.agent).name}`}>
                {getAgentName(isTyping.agent)}
              </h4>
              <span className="text-xs text-muted-foreground">typing...</span>
            </div>
            <div className={`${getAgentStyles(isTyping.agent).message} border rounded-lg p-3`}>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
