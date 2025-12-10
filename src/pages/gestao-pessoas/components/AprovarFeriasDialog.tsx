import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';

interface AprovarFeriasDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  solicitacao: {
    id: string;
    pessoa_id: string;
    data_inicio: string;
    data_fim: string;
    total_dias: number;
    observacoes: string | null;
    pessoa: {
      nome_completo: string;
    };
  };
  onSuccess: () => void;
}

export function AprovarFeriasDialog({ open, onOpenChange, solicitacao, onSuccess }: AprovarFeriasDialogProps) {
  const [loading, setLoading] = useState(false);
  const [motivoReprovacao, setMotivoReprovacao] = useState('');
  const { toast } = useToast();
  const { user } = useAuth();

  // Verificar se o usuário pode aprovar
  const canApprove = user?.email === 'jessica@cayena.com' || user?.email === 'paulo.souza@cayena.com';

  const handleApproval = async (approved: boolean) => {
    if (!canApprove) {
      toast({
        title: "Erro",
        description: "Você não tem permissão para aprovar solicitações de férias.",
        variant: "destructive"
      });
      return;
    }

    if (!approved && !motivoReprovacao.trim()) {
      toast({
        title: "Erro",
        description: "Motivo da reprovação é obrigatório.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const updateData: any = {
        status: approved ? 'aprovado' : 'reprovado',
        aprovado_por: user?.id,
        aprovado_em: new Date().toISOString(),
      };

      if (!approved) {
        updateData.motivo_reprovacao = motivoReprovacao;
      }

      const { error } = await supabase
        .from('ferias_solicitacoes')
        .update(updateData)
        .eq('id', solicitacao.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: `Solicitação ${approved ? 'aprovada' : 'reprovada'} com sucesso.`,
      });

      onSuccess();
    } catch (error) {
      console.error('Erro ao processar solicitação:', error);
      toast({
        title: "Erro",
        description: "Não foi possível processar a solicitação.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!canApprove) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Acesso Negado</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Você não tem permissão para aprovar solicitações de férias.
          </p>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Avaliar Solicitação de Férias</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="font-medium">Solicitante</Label>
            <p className="text-sm text-muted-foreground">{solicitacao.pessoa.nome_completo}</p>
          </div>

          <div>
            <Label className="font-medium">Período</Label>
            <p className="text-sm text-muted-foreground">
              {(() => {
                const [yearInicio, monthInicio, dayInicio] = solicitacao.data_inicio.split('-').map(Number);
                const [yearFim, monthFim, dayFim] = solicitacao.data_fim.split('-').map(Number);
                return `${format(new Date(yearInicio, monthInicio - 1, dayInicio), 'dd/MM/yyyy')} - ${format(new Date(yearFim, monthFim - 1, dayFim), 'dd/MM/yyyy')}`;
              })()}
            </p>
          </div>

          <div>
            <Label className="font-medium">Total de dias</Label>
            <p className="text-sm text-muted-foreground">{solicitacao.total_dias} dias</p>
          </div>

          {solicitacao.observacoes && (
            <div>
              <Label className="font-medium">Observações</Label>
              <p className="text-sm text-muted-foreground">{solicitacao.observacoes}</p>
            </div>
          )}

          <div>
            <Label>Motivo da reprovação (obrigatório se reprovar)</Label>
            <Textarea
              value={motivoReprovacao}
              onChange={(e) => setMotivoReprovacao(e.target.value)}
              placeholder="Digite o motivo caso reprove a solicitação"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleApproval(false)}
              disabled={loading}
            >
              {loading ? 'Processando...' : 'Reprovar'}
            </Button>
            <Button
              onClick={() => handleApproval(true)}
              disabled={loading}
            >
              {loading ? 'Processando...' : 'Aprovar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}