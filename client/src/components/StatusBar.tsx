import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Pause, OctagonMinus } from 'lucide-react';
import { DebateSession } from '@/types/debate';

interface StatusBarProps {
  session: DebateSession | null;
  isConnected: boolean;
  onStop: () => void;
}

export function StatusBar({ session, isConnected, onStop }: StatusBarProps) {
  const exportDebate = () => {
    if (!session) return;
    
    const data = {
      session,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debate-${session.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!session) return null;

  return (
    <div className="bg-card border-b border-border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full animate-pulse ${
              session.status === 'active' ? 'bg-green-500' : 
              session.status === 'completed' ? 'bg-blue-500' :
              session.status === 'error' ? 'bg-red-500' : 'bg-gray-400'
            }`} />
            <Badge variant={session.status === 'active' ? 'default' : 'secondary'} data-testid="status-badge">
              {session.status === 'active' ? 'Debate Active' : 
               session.status === 'completed' ? 'Debate Complete' :
               session.status === 'error' ? 'Error' : 'Pending'}
            </Badge>
          </div>
          <div className="text-sm text-muted-foreground" data-testid="round-info">
            Round {session.currentRound} of {session.rounds}
          </div>
          <div className="text-sm text-muted-foreground">
            Session: <span className="font-mono text-xs" data-testid="session-id">{session.id.slice(0, 8)}...</span>
          </div>
          {!isConnected && session.status === 'active' && (
            <Badge variant="destructive">Disconnected</Badge>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={exportDebate}
            data-testid="button-export"
          >
            <Download className="mr-1 h-4 w-4" />
            Export
          </Button>
          {session.status === 'active' && (
            <Button
              variant="destructive"
              size="sm"
              onClick={onStop}
              data-testid="button-stop"
            >
              <OctagonMinus className="mr-1 h-4 w-4" />
              OctagonMinus
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
