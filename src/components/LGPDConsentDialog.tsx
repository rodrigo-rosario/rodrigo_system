import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, FileText, ExternalLink } from 'lucide-react';
import { useLGPD } from '@/hooks/useLGPD';

interface LGPDConsentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userEmail: string;
  userName?: string;
  context: string;
  purpose: string;
  onConsentGiven?: () => void;
  required?: boolean;
}

export const LGPDConsentDialog: React.FC<LGPDConsentDialogProps> = ({
  open,
  onOpenChange,
  userEmail,
  userName,
  context,
  purpose,
  onConsentGiven,
  required = false
}) => {
  const [dataProcessingConsent, setDataProcessingConsent] = useState(false);
  const [privacyPolicyRead, setPrivacyPolicyRead] = useState(false);
  const { recordConsent, loading } = useLGPD();

  const handleSubmit = async () => {
    if (!dataProcessingConsent || !privacyPolicyRead) {
      return;
    }

    const success = await recordConsent({
      email: userEmail,
      name: userName,
      consentType: 'data_processing',
      purpose,
      consented: true,
      context
    });

    if (success) {
      onConsentGiven?.();
      onOpenChange(false);
    }
  };

  const handleReject = () => {
    if (!required) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Consentimento LGPD - Proteção de Dados
          </DialogTitle>
          <DialogDescription>
            Para continuar, precisamos do seu consentimento para o tratamento dos seus dados pessoais.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[400px] pr-4">
          <div className="space-y-4">
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertDescription>
                <strong>Finalidade:</strong> {purpose}
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <h4 className="font-medium text-sm">Como trataremos seus dados:</h4>
              <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                <li>• <strong>Coleta:</strong> Apenas dados necessários para a finalidade descrita</li>
                <li>• <strong>Uso:</strong> Exclusivamente para a finalidade consentida</li>
                <li>• <strong>Armazenamento:</strong> Em servidores seguros com criptografia</li>
                <li>• <strong>Compartilhamento:</strong> Não compartilhamos com terceiros</li>
                <li>• <strong>Retenção:</strong> Mantidos apenas pelo tempo necessário</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-sm">Seus direitos:</h4>
              <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                <li>• Confirmar a existência de tratamento dos seus dados</li>
                <li>• Acessar os seus dados</li>
                <li>• Corrigir dados incompletos, inexatos ou desatualizados</li>
                <li>• Solicitar a exclusão dos dados</li>
                <li>• Revogar o consentimento a qualquer momento</li>
              </ul>
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex items-start space-x-2">
                <Checkbox
                  id="data-processing"
                  checked={dataProcessingConsent}
                  onCheckedChange={(checked) => setDataProcessingConsent(checked as boolean)}
                />
                <label
                  htmlFor="data-processing"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Consinto com o tratamento dos meus dados pessoais para a finalidade descrita acima
                </label>
              </div>

              <div className="flex items-start space-x-2">
                <Checkbox
                  id="privacy-policy"
                  checked={privacyPolicyRead}
                  onCheckedChange={(checked) => setPrivacyPolicyRead(checked as boolean)}
                />
                <label
                  htmlFor="privacy-policy"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Li e aceito a{' '}
                  <button
                    type="button"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                    onClick={() => window.open('/politica-privacidade', '_blank')}
                  >
                    Política de Privacidade
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </label>
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter>
          {!required && (
            <Button variant="outline" onClick={handleReject} disabled={loading}>
              Rejeitar
            </Button>
          )}
          <Button
            onClick={handleSubmit}
            disabled={!dataProcessingConsent || !privacyPolicyRead || loading}
            className="min-w-[120px]"
          >
            {loading ? "Processando..." : "Aceitar e Continuar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};