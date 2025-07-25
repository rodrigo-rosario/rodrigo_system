import React from 'react';
import { Button } from '@/components/ui/button';
import { Shield, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const LGPDFooter: React.FC = () => {
  const navigate = useNavigate();

  return (
    <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            <span>Sistema em conformidade com a LGPD</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/politica-privacidade')}
              className="flex items-center gap-2 text-sm"
            >
              <FileText className="h-4 w-4" />
              Política de Privacidade Interna
            </Button>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t text-center text-xs text-muted-foreground">
          <p>
            Sistema interno em conformidade com a LGPD. 
            Para questões sobre tratamento de dados: dpo@empresa.com
          </p>
        </div>
      </div>
    </footer>
  );
};