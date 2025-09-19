import { Badge } from '@/components/ui/badge';
import { Microscope, Brain, Gavel } from 'lucide-react';

interface AgentStatusProps {
  status: string;
  isActive: boolean;
}

export function AgentStatus({ status, isActive }: AgentStatusProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Participants</h3>
      
      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
            <Microscope className="text-white h-4 w-4" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-blue-900 dark:text-blue-100">Dr. Scientist</h4>
            <div className="flex items-center space-x-2 mt-1">
              <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
              <span className="text-xs text-blue-700 dark:text-blue-300" data-testid="status-scientist">
                {isActive ? 'Active' : 'Ready'}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full flex items-center justify-center">
            <Brain className="text-white h-4 w-4" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-purple-900 dark:text-purple-100">Prof. Philosopher</h4>
            <div className="flex items-center space-x-2 mt-1">
              <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
              <span className="text-xs text-purple-700 dark:text-purple-300" data-testid="status-philosopher">
                {isActive ? 'Active' : 'Ready'}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-yellow-700 rounded-full flex items-center justify-center">
            <Gavel className="text-white h-4 w-4" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-yellow-900 dark:text-yellow-100">AI Judge</h4>
            <div className="flex items-center space-x-2 mt-1">
              <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
              <span className="text-xs text-yellow-700 dark:text-yellow-300" data-testid="status-judge">
                {isActive ? 'Analyzing' : 'Standby'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
