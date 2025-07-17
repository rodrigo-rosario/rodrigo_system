import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { HelpCircle, Send } from 'lucide-react';

interface AccessRequestButtonProps {
  permission: string;
  moduleName: string;
  className?: string;
}

export function AccessRequestButton({ permission, moduleName, className }: AccessRequestButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [requestedLevel, setRequestedLevel] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast({
        title: "Justificativa obrigatória",
        description: "Por favor, informe por que você precisa deste acesso",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.rpc('request_access', {
        _permission: permission,
        _level: requestedLevel || null,
        _reason: reason
      });

      if (error) throw error;

      toast({
        title: "Solicitação enviada",
        description: `Sua solicitação de acesso ao módulo ${moduleName} foi enviada para análise`,
      });

      setIsOpen(false);
      setReason('');
      setRequestedLevel('');
    } catch (error: any) {
      console.error('Erro ao solicitar acesso:', error);
      toast({
        title: "Erro ao solicitar acesso",
        description: error.message || "Não foi possível enviar sua solicitação",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className}>
          <HelpCircle className="w-4 h-4 mr-2" />
          Solicitar Acesso
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Solicitar Acesso</DialogTitle>
          <DialogDescription>
            Solicite acesso ao módulo {moduleName}. Sua solicitação será analisada por um administrador.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Nível de acesso desejado (opcional):</label>
            <Select value={requestedLevel} onValueChange={setRequestedLevel}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um nível" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="level_1">Nível 1 - Usuário Básico</SelectItem>
                <SelectItem value="level_2">Nível 2 - Usuário Intermediário</SelectItem>
                <SelectItem value="level_3">Nível 3 - Usuário Avançado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Justificativa:</label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Por que você precisa deste acesso? Explique como pretende usar esta funcionalidade..."
              className="min-h-[100px]"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || !reason.trim()}
            className="flex-1"
          >
            <Send className="w-4 h-4 mr-2" />
            {isSubmitting ? 'Enviando...' : 'Enviar Solicitação'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}