import { useState } from 'react';
import { TopicInput } from '@/components/TopicInput';
import { TranscriptView } from '@/components/TranscriptView';
import { StatusBar } from '@/components/StatusBar';
import { JudgmentPanel } from '@/components/JudgmentPanel';
import { AgentStatus } from '@/components/AgentStatus';
import { useDebate } from '@/hooks/use-debate';
import { MessageSquareDashed, Moon, History, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DebatePage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const {
    currentSession,
    messages,
    currentJudgment,
    isTyping,
    isConnected,
    recentSessions,
    startDebate,
    stopDebate,
    isStarting,
  } = useDebate();

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const isActive = currentSession?.status === 'active';

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-lg bg-card/90">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <MessageSquareDashed className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Project Agora</h1>
                <p className="text-muted-foreground text-sm">AI-Powered Multi-Agent Debate Platform</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={toggleTheme}
                data-testid="button-theme"
              >
                <Moon className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-history">
                <History className="h-4 w-4" />
              </Button>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <User className="text-primary-foreground h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex h-[calc(100vh-80px)]">
        
        {/* Topic Input Sidebar */}
        <aside className="w-80 bg-card border-r border-border p-6 overflow-y-auto hidden lg:block">
          <div className="space-y-6">
            <TopicInput 
              onStartDebate={startDebate}
              isStarting={isStarting}
              isActive={isActive}
            />
            
            <AgentStatus 
              status={currentSession?.status || 'idle'}
              isActive={isActive}
            />
          </div>
        </aside>

        {/* Main Debate Area */}
        <main className="flex-1 flex flex-col bg-background">
          <StatusBar 
            session={currentSession}
            isConnected={isConnected}
            onStop={stopDebate}
          />
          
          <TranscriptView 
            session={currentSession}
            messages={messages}
            isTyping={isTyping}
          />
        </main>

        {/* Judgment Panel */}
        <aside className="w-80 bg-card border-l border-border p-6 overflow-y-auto hidden xl:block">
          <JudgmentPanel 
            session={currentSession}
            judgment={currentJudgment}
            recentSessions={recentSessions}
          />
        </aside>
      </div>

      {/* Mobile Bottom Sheet */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 lg:hidden">
        <Button 
          onClick={() => {
            const topic = prompt('Enter debate topic:');
            if (topic) startDebate(topic);
          }}
          className="w-full"
          disabled={isActive}
          data-testid="button-mobile-start"
        >
          {isActive ? 'Debate Active' : 'Start New Debate'}
        </Button>
      </div>
    </div>
  );
}
