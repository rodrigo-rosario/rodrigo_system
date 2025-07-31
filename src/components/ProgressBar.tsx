import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, FileSpreadsheet, Clock } from 'lucide-react';

interface ProgressBarProps {
  progress: number;
  total: number;
  processed: number;
  stage: string;
  fileName?: string;
  isVisible: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  total,
  processed,
  stage,
  fileName,
  isVisible
}) => {
  if (!isVisible) return null;

  const percentage = total > 0 ? Math.round((processed / total) * 100) : 0;

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-primary animate-pulse" />
          <span className="text-sm font-medium">Processando importação</span>
          {fileName && (
            <div className="flex items-center gap-1 ml-auto">
              <FileSpreadsheet className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{fileName}</span>
            </div>
          )}
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{stage}</span>
            <span>{processed.toLocaleString()} de {total.toLocaleString()} registros</span>
          </div>
          <Progress value={percentage} className="h-2" />
          <div className="flex justify-between items-center text-xs">
            <span className="text-muted-foreground">{percentage}% concluído</span>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span className="text-muted-foreground">
                {percentage > 0 ? 
                  `~${Math.round(((100 - percentage) / percentage) * 2)}min restantes` : 
                  'Calculando tempo...'
                }
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProgressBar;