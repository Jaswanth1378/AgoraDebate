import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Lightbulb, Play } from 'lucide-react';

interface TopicInputProps {
  onStartDebate: (topic: string, rounds: number, mode: string) => void;
  isStarting: boolean;
  isActive: boolean;
}

export function TopicInput({ onStartDebate, isStarting, isActive }: TopicInputProps) {
  const [topic, setTopic] = useState('');
  const [rounds, setRounds] = useState('3');
  const [mode, setMode] = useState('formal');

  const handleSubmit = () => {
    if (!topic.trim()) return;
    onStartDebate(topic, parseInt(rounds), mode);
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-6">
          <div>
            <div className="flex items-center mb-4">
              <Lightbulb className="text-accent mr-2 h-5 w-5" />
              <h2 className="text-lg font-semibold">Debate Topic</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="topic" className="text-sm font-medium text-muted-foreground block mb-2">
                  Enter your debate topic
                </Label>
                <Textarea
                  id="topic"
                  data-testid="input-topic"
                  placeholder="e.g., Should artificial intelligence research be regulated by governments?"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="resize-none h-24"
                  disabled={isActive}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground block mb-2">
                    Rounds
                  </Label>
                  <Select value={rounds} onValueChange={setRounds} disabled={isActive}>
                    <SelectTrigger data-testid="select-rounds">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3</SelectItem>
                      <SelectItem value="5">5</SelectItem>
                      <SelectItem value="7">7</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground block mb-2">
                    Mode
                  </Label>
                  <Select value={mode} onValueChange={setMode} disabled={isActive}>
                    <SelectTrigger data-testid="select-mode">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="academic">Academic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Button
                onClick={handleSubmit}
                disabled={!topic.trim() || isStarting || isActive}
                className="w-full"
                data-testid="button-start-debate"
              >
                <Play className="mr-2 h-4 w-4" />
                {isStarting ? 'Starting...' : 'Start Debate'}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
