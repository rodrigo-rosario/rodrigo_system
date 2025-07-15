import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { differenceInDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { DateInput } from './DateInput';

const formSchema = z.object({
  data_inicio: z.date({ required_error: 'Data de início é obrigatória' }),
  data_fim: z.date({ required_error: 'Data de fim é obrigatória' }),
  observacoes: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface SolicitarFeriasDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pessoa: { id: string; nome_completo: string; saldo_ferias: number; user_id?: string | null };
  onSuccess: () => void;
}

export function SolicitarFeriasDialog({ open, onOpenChange, pessoa, onSuccess }: SolicitarFeriasDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const dataInicio = form.watch('data_inicio');
  const dataFim = form.watch('data_fim');
  const totalDias = dataInicio && dataFim ? differenceInDays(dataFim, dataInicio) + 1 : 0;

  const onSubmit = async (data: FormData) => {
    if (totalDias > pessoa.saldo_ferias) {
      toast({
        title: "Erro",
        description: `Não há saldo suficiente. Disponível: ${pessoa.saldo_ferias} dias.`,
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Obter o usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      // Se a pessoa não tem user_id vinculado, vamos vincular agora
      if (!pessoa.user_id) {
        console.log('🔗 Vinculando pessoa ao usuário:', pessoa.nome_completo, 'ao usuário:', user.id);
        
        const { error: updateError } = await supabase
          .from('pessoas')
          .update({ user_id: user.id })
          .eq('id', pessoa.id);
          
        if (updateError) {
          console.error('Erro ao vincular pessoa ao usuário:', updateError);
          throw updateError;
        }
      }
      
      const { error } = await supabase
        .from('ferias_solicitacoes')
        .insert({
          pessoa_id: pessoa.id,
          data_inicio: data.data_inicio.toISOString().split('T')[0],
          data_fim: data.data_fim.toISOString().split('T')[0],
          total_dias: totalDias,
          observacoes: data.observacoes || null,
          created_by: user.id,
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Solicitação de férias enviada com sucesso.",
      });

      form.reset();
      onSuccess();
    } catch (error) {
      console.error('Erro ao solicitar férias:', error);
      toast({
        title: "Erro",
        description: "Não foi possível enviar a solicitação.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Solicitar Férias - {pessoa.nome_completo}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="data_inicio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Saída (Início das Férias) *</FormLabel>
                  <FormControl>
                    <DateInput
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="dd/mm/aaaa"
                      disablePast={true}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="data_fim"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Retorno (Fim das Férias) *</FormLabel>
                  <FormControl>
                    <DateInput
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="dd/mm/aaaa"
                      disablePast={true}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {totalDias > 0 && (
              <div className="p-4 bg-gradient-to-r from-primary/5 to-success/5 border border-primary/20 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-foreground">Total de dias solicitados:</span>
                  <span className="text-lg font-bold text-primary">{totalDias} dias</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Saldo disponível:</span>
                  <span className={`text-sm font-medium ${pessoa.saldo_ferias >= totalDias ? 'text-success' : 'text-danger'}`}>
                    {pessoa.saldo_ferias} dias
                  </span>
                </div>
                {totalDias > pessoa.saldo_ferias && (
                  <div className="mt-2 p-2 bg-danger-light rounded text-sm text-danger">
                    ⚠️ Saldo insuficiente! Você está solicitando {totalDias - pessoa.saldo_ferias} dias a mais do que tem disponível.
                  </div>
                )}
              </div>
            )}

            <FormField
              control={form.control}
              name="observacoes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações (opcional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Motivo das férias, observações especiais, etc." 
                      {...field} 
                      rows={3} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading || totalDias > pessoa.saldo_ferias || totalDias <= 0}>
                {loading ? 'Enviando solicitação...' : 'Enviar para Aprovação'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}