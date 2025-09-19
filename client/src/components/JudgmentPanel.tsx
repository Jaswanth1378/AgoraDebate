import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { DebateSession, JudgmentResult } from '@/types/debate';
import { Gavel, Microscope, Brain, Trophy } from 'lucide-react';

interface JudgmentPanelProps {
  session: DebateSession | null;
  judgment: JudgmentResult | null;
  recentSessions: DebateSession[];
}

export function JudgmentPanel({ session, judgment, recentSessions }: JudgmentPanelProps) {
  if (!session) {
    return (
      <div className="space-y-6">
        <div>
          <div className="flex items-center mb-4">
            <Gavel className="text-accent mr-2 h-5 w-5" />
            <h2 className="text-lg font-semibold">AI Judge Analysis</h2>
          </div>
          <div className="text-center text-muted-foreground py-8">
            <Gavel className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p>No active debate to analyze</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center mb-4">
          <Gavel className="text-accent mr-2 h-5 w-5" />
          <h2 className="text-lg font-semibold">AI Judge Analysis</h2>
        </div>
        
        {/* Current Round Analysis */}
        {judgment && (
          <Card className="mb-4">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Round {judgment.round} Analysis</h3>
                <Badge variant="secondary" data-testid="analysis-status">
                  {session.status === 'active' ? 'In Progress' : 'Complete'}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Argument Strength</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Microscope className="h-4 w-4 text-blue-600" />
                      <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Dr. Scientist</span>
                          <span data-testid="score-scientist">{judgment.scores.scientist || 0}%</span>
                        </div>
                        <Progress value={judgment.scores.scientist || 0} className="h-2" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Brain className="h-4 w-4 text-purple-600" />
                      <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Prof. Philosopher</span>
                          <span data-testid="score-philosopher">{judgment.scores.philosopher || 0}%</span>
                        </div>
                        <Progress value={judgment.scores.philosopher || 0} className="h-2" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {judgment.analysis && (
                <div className="mt-4 p-3 bg-muted rounded border">
                  <div className="text-xs font-medium mb-1">Judge's Analysis</div>
                  <p className="text-xs text-muted-foreground" data-testid="judge-analysis">
                    {judgment.analysis}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
        
        {/* Overall Scores */}
        {session.scores && (
          <Card>
            <CardContent className="pt-4">
              <h3 className="font-medium mb-3 text-yellow-900 dark:text-yellow-100 flex items-center">
                <Trophy className="mr-2 h-4 w-4" />
                Overall Debate Score
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                      <Microscope className="text-white h-3 w-3" />
                    </div>
                    <span className="text-sm font-medium">Dr. Scientist</span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-600 dark:text-blue-400" data-testid="total-scientist">
                      {Math.round(session.scores.scientist || 0)}
                    </div>
                    <div className="text-xs text-muted-foreground">points</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full flex items-center justify-center">
                      <Brain className="text-white h-3 w-3" />
                    </div>
                    <span className="text-sm font-medium">Prof. Philosopher</span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600 dark:text-purple-400" data-testid="total-philosopher">
                      {Math.round(session.scores.philosopher || 0)}
                    </div>
                    <div className="text-xs text-muted-foreground">points</div>
                  </div>
                </div>
              </div>
              
              {session.finalJudgment && (
                <div className="mt-4 p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded border border-yellow-300 dark:border-yellow-700">
                  <div className="text-xs font-medium text-yellow-800 dark:text-yellow-200 mb-1">Final Judgment</div>
                  <p className="text-xs text-yellow-700 dark:text-yellow-300" data-testid="final-judgment">
                    {session.finalJudgment}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Debate History */}
      {recentSessions.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">Recent Sessions</h3>
          
          <div className="space-y-2">
            {recentSessions.slice(0, 3).map((recentSession) => (
              <Card 
                key={recentSession.id} 
                className="p-3 hover:bg-muted/50 transition-colors cursor-pointer" 
                data-testid={`session-${recentSession.id}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-medium truncate">{recentSession.topic}</h4>
                  <span className="text-xs text-muted-foreground">
                    {recentSession.createdAt ? new Date(recentSession.createdAt).toLocaleDateString() : ''}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Status: <Badge variant="outline" className="text-xs">{recentSession.status}</Badge>
                  {recentSession.rounds && ` • ${recentSession.rounds} rounds`}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
