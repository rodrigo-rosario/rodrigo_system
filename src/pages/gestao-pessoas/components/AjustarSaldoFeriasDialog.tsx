import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const formSchema = z.object({
  novo_saldo: z.number().min(0, 'O saldo deve ser maior ou igual a zero').max(60, 'O saldo máximo é 60 dias'),
  motivo: z.string().min(5, 'Informe o motivo do ajuste (mínimo 5 caracteres)'),
});

type FormData = z.infer<typeof formSchema>;

interface AjustarSaldoFeriasDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pessoa: { id: string; nome_completo: string; saldo_ferias: number };
  onSuccess: () => void;
}

export function AjustarSaldoFeriasDialog({ open, onOpenChange, pessoa, onSuccess }: AjustarSaldoFeriasDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      novo_saldo: pessoa.saldo_ferias,
    }
  });

  const novoSaldo = form.watch('novo_saldo');
  const diferenca = novoSaldo - pessoa.saldo_ferias;

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      // Atualizar o saldo de férias
      const { error: updateError } = await supabase
        .from('pessoas')
        .update({ saldo_ferias: data.novo_saldo })
        .eq('id', pessoa.id);

      if (updateError) throw updateError;

      // Registrar o ajuste no histórico
      const { error: historicoError } = await supabase
        .from('ferias_historico')
        .insert({
          pessoa_id: pessoa.id,
          data_inicio: new Date().toISOString().split('T')[0],
          data_fim: new Date().toISOString().split('T')[0],
          total_dias: diferenca,
          tipo: diferenca > 0 ? 'ajuste_credito' : 'ajuste_debito',
          observacoes: `Ajuste de saldo por ${user.email}. Motivo: ${data.motivo}`,
          created_by: user.id,
        });

      if (historicoError) throw historicoError;

      toast({
        title: "Sucesso",
        description: `Saldo de férias ajustado para ${data.novo_saldo} dias.`,
      });

      form.reset();
      onSuccess();
    } catch (error) {
      console.error('Erro ao ajustar saldo:', error);
      toast({
        title: "Erro",
        description: "Não foi possível ajustar o saldo de férias.",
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
          <DialogTitle>Ajustar Saldo de Férias - {pessoa.nome_completo}</DialogTitle>
        </DialogHeader>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Este ajuste altera o saldo total de dias de férias disponíveis. Use apenas para correções ou ajustes excepcionais.
          </AlertDescription>
        </Alert>

        <div className="rounded-lg border border-border p-3 bg-muted/50">
          <p className="text-sm font-medium">Saldo atual: {pessoa.saldo_ferias} dias</p>
          {diferenca !== 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {diferenca > 0 ? '+ ' : '- '}{Math.abs(diferenca)} dias
              {diferenca > 0 ? ' (crédito)' : ' (débito)'}
            </p>
          )}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="novo_saldo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Novo Saldo (dias)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      max={60}
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="motivo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Motivo do Ajuste</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Explique o motivo deste ajuste de saldo"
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
              <Button type="submit" disabled={loading || diferenca === 0}>
                {loading ? 'Ajustando...' : 'Confirmar Ajuste'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
