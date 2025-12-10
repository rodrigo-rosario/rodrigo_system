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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const formSchema = z.object({
  data_inicio: z.date({ required_error: 'Data de início é obrigatória' }),
  data_fim: z.date({ required_error: 'Data de fim é obrigatória' }),
  observacoes: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface LancarFeriasDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pessoa: { id: string; nome_completo: string; saldo_ferias: number; user_id?: string | null };
  onSuccess: () => void;
}

export function LancarFeriasDialog({ open, onOpenChange, pessoa, onSuccess }: LancarFeriasDialogProps) {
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

      // Inserir diretamente no histórico de férias
      const { error: historicoError } = await supabase
        .from('ferias_historico')
        .insert({
          pessoa_id: pessoa.id,
          data_inicio: data.data_inicio.toISOString().split('T')[0],
          data_fim: data.data_fim.toISOString().split('T')[0],
          total_dias: totalDias,
          tipo: 'ferias',
          observacoes: data.observacoes || null,
          created_by: user.id,
        });

      if (historicoError) throw historicoError;

      // Atualizar o saldo de férias
      const { error: updateError } = await supabase
        .from('pessoas')
        .update({ saldo_ferias: pessoa.saldo_ferias - totalDias })
        .eq('id', pessoa.id);

      if (updateError) throw updateError;

      toast({
        title: "Sucesso",
        description: "Férias lançadas no histórico com sucesso.",
      });

      form.reset();
      onSuccess();
    } catch (error) {
      console.error('Erro ao lançar férias:', error);
      toast({
        title: "Erro",
        description: "Não foi possível lançar as férias.",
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
          <DialogTitle>Lançar Férias Retroativas - {pessoa.nome_completo}</DialogTitle>
        </DialogHeader>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Este lançamento não passará por aprovação e será registrado diretamente no histórico, debitando o saldo de férias imediatamente.
          </AlertDescription>
        </Alert>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="data_inicio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Início</FormLabel>
                  <FormControl>
                    <DateInput
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Selecione a data de início"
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
                  <FormLabel>Data de Fim</FormLabel>
                  <FormControl>
                    <DateInput
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Selecione a data de fim"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {totalDias > 0 && (
              <div className="rounded-lg border border-border p-3 bg-muted/50">
                <p className="text-sm font-medium">Total de dias: {totalDias}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Saldo disponível: {pessoa.saldo_ferias} dias
                </p>
                <p className="text-xs text-muted-foreground">
                  Após lançamento: {pessoa.saldo_ferias - totalDias} dias
                </p>
              </div>
            )}

            <FormField
              control={form.control}
              name="observacoes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Adicione observações sobre este período de férias (opcional)"
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading || totalDias <= 0}>
                {loading ? 'Lançando...' : 'Lançar Férias'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
