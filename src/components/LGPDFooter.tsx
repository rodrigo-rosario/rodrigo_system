import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Shield, FileText, UserCheck } from 'lucide-react';
import { LGPDRequestDialog } from './LGPDRequestDialog';
import { useNavigate } from 'react-router-dom';

export const LGPDFooter: React.FC = () => {
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>Seus dados estão protegidos pela LGPD</span>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/politica-privacidade')}
                className="flex items-center gap-2 text-sm"
              >
                <FileText className="h-4 w-4" />
                Política de Privacidade
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setRequestDialogOpen(true)}
                className="flex items-center gap-2 text-sm"
              >
                <UserCheck className="h-4 w-4" />
                Exercer Direitos LGPD
              </Button>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t text-center text-xs text-muted-foreground">
            <p>
              Em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018). 
              Para dúvidas sobre privacidade: privacidade@empresa.com
            </p>
          </div>
        </div>
      </footer>

      <LGPDRequestDialog
        open={requestDialogOpen}
        onOpenChange={setRequestDialogOpen}
      />
    </>
  );
};