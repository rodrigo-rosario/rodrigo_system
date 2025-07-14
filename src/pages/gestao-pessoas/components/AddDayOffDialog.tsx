import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { DateInput } from './DateInput';

const formSchema = z.object({
  pessoa_id: z.string().min(1, 'Pessoa é obrigatória'),
  data_trabalhada: z.date({ required_error: 'Data trabalhada é obrigatória' }),
  nome_feriado: z.string().min(1, 'Nome do feriado é obrigatório'),
  compensado: z.boolean().default(false),
});

type FormData = z.infer<typeof formSchema>;

interface AddDayOffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pessoas: Array<{ id: string; nome_completo: string }>;
  onSuccess: () => void;
}

export function AddDayOffDialog({ open, onOpenChange, pessoas, onSuccess }: AddDayOffDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      compensado: false,
    },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('dayoff')
        .insert({
          pessoa_id: data.pessoa_id,
          data_trabalhada: data.data_trabalhada.toISOString().split('T')[0],
          nome_feriado: data.nome_feriado,
          compensado: data.compensado,
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Day off adicionado com sucesso.",
      });

      form.reset();
      onSuccess();
    } catch (error) {
      console.error('Erro ao adicionar day off:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o day off.",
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
          <DialogTitle>Novo Day Off</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pessoa_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pessoa *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma pessoa" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pessoas.map((pessoa) => (
                        <SelectItem key={pessoa.id} value={pessoa.id}>
                          {pessoa.nome_completo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="data_trabalhada"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data Trabalhada *</FormLabel>
                  <FormControl>
                    <DateInput
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="dd/mm/aaaa"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nome_feriado"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Feriado *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Natal, Ano Novo, etc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="compensado"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Compensado</FormLabel>
                  </div>
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Adicionando...' : 'Adicionar'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}