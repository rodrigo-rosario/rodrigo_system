import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { createDateKeyInSaoPaulo, createDateFromKeyInSaoPaulo } from '@/lib/timezone-utils';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { cn, formatNumberBR } from '@/lib/utils';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import MessageReturnImport from '@/components/MessageReturnImport';

const buttonOptions = [
  'Receber 2ª via',
  'Converse com especialista', 
  'Solicitar 2ª Via',
  'Falar com especialista'
];

const formSchema = z.object({
  date: z.date({
    required_error: 'Data é obrigatória',
  }),
  days_late: z.number({
    required_error: 'Dias em atraso é obrigatório',
  }).min(0, 'Deve ser um número positivo'),
  messages_sent_dispatches: z.number({
    required_error: 'Mensagens enviadas (disparos) é obrigatório',
  }).min(0, 'Deve ser um número positivo'),
  messages_sent: z.number({
    required_error: 'Mensagens enviadas (meta) é obrigatório',
  }).min(0, 'Deve ser um número positivo'),
  messages_delivered: z.number({
    required_error: 'Mensagens entregues é obrigatório', 
  }).min(0, 'Deve ser um número positivo'),
  messages_read: z.number({
    required_error: 'Mensagens lidas é obrigatório',
  }).min(0, 'Deve ser um número positivo'),
  messages_error: z.number({
    required_error: 'Mensagens de erro é obrigatório',
  }).min(0, 'Deve ser um número positivo'),
  button_clicks: z.record(z.number().min(0)).refine(
    (data) => Object.keys(data).length <= 2,
    { message: 'Máximo 2 botões selecionados' }
  ),
});

type FormData = z.infer<typeof formSchema>;

interface ManualIndicator {
  id: string;
  date: string;
  days_late: number;
  messages_sent_dispatches?: number;
  messages_sent: number;
  messages_delivered: number;
  messages_read: number;
  messages_error: number;
  button_clicks: string[];
  source: string;
  created_at: string;
  updated_at: string;
}

const ManualDataTab = () => {
  const [indicators, setIndicators] = useState<ManualIndicator[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterDate, setFilterDate] = useState<Date | null>(null);
  const [filterDaysLate, setFilterDaysLate] = useState<string>('');
  const [selectedButtons, setSelectedButtons] = useState<Record<string, number>>({});
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [autoDispatches, setAutoDispatches] = useState<number>(0);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      days_late: 0,
      messages_sent_dispatches: 0,
      messages_sent: 0,
      messages_delivered: 0,
      messages_read: 0,
      messages_error: 0,
      button_clicks: {},
    },
  });

  const fetchIndicators = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('manual_indicators')
        .select('*')
        .order('date', { ascending: false })
        .order('days_late', { ascending: true });

      if (error) throw error;
      setIndicators(data || []);
    } catch (error) {
      console.error('Erro ao buscar indicadores:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os dados',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIndicators();
  }, []);

  const handleButtonToggle = (buttonName: string, checked: boolean) => {
    setSelectedButtons(prev => {
      const newSelection = { ...prev };
      
      if (checked) {
        // Verificar se já temos 2 botões selecionados
        if (Object.keys(newSelection).length >= 2) {
          toast({
            title: 'Limite atingido',
            description: 'Máximo 2 botões podem ser selecionados',
            variant: 'destructive',
          });
          return prev;
        }
        newSelection[buttonName] = 0; // Iniciar com 0 cliques
      } else {
        delete newSelection[buttonName];
      }
      
      return newSelection;
    });
  };

  const handleButtonValueChange = (buttonName: string, value: number) => {
    setSelectedButtons(prev => ({
      ...prev,
      [buttonName]: value
    }));
  };

  // Função para buscar a quantidade de clientes únicos com determinado atraso
  const fetchDispatchCount = async (daysLate: number) => {
    try {
      const { data, error } = await supabase
        .from('imported_data_records')
        .select('cpf_cnpj_disparo')
        .eq('atraso', daysLate);

      if (error) throw error;
      
      // Contar clientes únicos
      const uniqueClients = [...new Set(data?.map(record => record.cpf_cnpj_disparo) || [])];
      return uniqueClients.length;
    } catch (error) {
      console.error('Erro ao buscar dados de disparos:', error);
      return 0;
    }
  };

  // Função para calcular mensagens de erro automaticamente
  const calculateErrorMessages = (dispatches: number, meta: number) => {
    const errors = dispatches - meta;
    return Math.max(0, errors); // Não permitir números negativos
  };

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      
      // Converter os botões selecionados para o formato do banco
      const buttonClicksArray = Object.entries(selectedButtons).map(
        ([buttonName, count]) => `${buttonName}: ${count}`
      );
      
      // Garantir que a data seja formatada corretamente no fuso horário de São Paulo
      const dateString = createDateKeyInSaoPaulo(data.date);
      
      const payload = {
        date: dateString,
        days_late: data.days_late,
        messages_sent_dispatches: data.messages_sent_dispatches,
        messages_sent: data.messages_sent,
        messages_delivered: data.messages_delivered,
        messages_read: data.messages_read,
        messages_error: data.messages_error,
        button_clicks: buttonClicksArray,
      };

      if (editingId) {
        const { error } = await supabase
          .from('manual_indicators')
          .update(payload)
          .eq('id', editingId);

        if (error) throw error;
        toast({
          title: 'Sucesso',
          description: 'Registro atualizado com sucesso',
        });
      } else {
        const { error } = await supabase
          .from('manual_indicators')
          .insert([payload]);

        if (error) throw error;
        toast({
          title: 'Sucesso', 
          description: 'Registro criado com sucesso',
        });
      }

      setDialogOpen(false);
      setEditingId(null);
      setSelectedButtons({});
      form.reset();
      fetchIndicators();
    } catch (error: any) {
      console.error('Erro ao salvar:', error);
      toast({
        title: 'Erro',
        description: error.message || 'Não foi possível salvar o registro',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (indicator: ManualIndicator) => {
    setEditingId(indicator.id);
    
    // Converter button_clicks de volta para o formato do formulário
    const buttonClicks: Record<string, number> = {};
    indicator.button_clicks.forEach(click => {
      const [buttonName, count] = click.split(': ');
      if (buttonName && count) {
        buttonClicks[buttonName] = parseInt(count) || 0;
      }
    });
    setSelectedButtons(buttonClicks);
    
    form.reset({
      date: createDateFromKeyInSaoPaulo(indicator.date),
      days_late: indicator.days_late,
      messages_sent_dispatches: indicator.messages_sent_dispatches || 0,
      messages_sent: indicator.messages_sent,
      messages_delivered: indicator.messages_delivered,
      messages_read: indicator.messages_read,
      messages_error: indicator.messages_error,
      button_clicks: buttonClicks,
    });
    setDialogOpen(true);
  };

  const openDeleteConfirmation = (id: string) => {
    setDeleteId(id);
    setConfirmDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from('manual_indicators')
        .delete()
        .eq('id', deleteId);

      if (error) throw error;
      
      toast({
        title: 'Sucesso',
        description: 'Registro excluído com sucesso',
      });
      fetchIndicators();
    } catch (error) {
      console.error('Erro ao excluir:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o registro',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setDeleteId(null);
    }
  };

  const filteredIndicators = indicators.filter(indicator => {
    let matchesDate = true;
    if (filterDate) {
      // Garantir que a comparação de data seja feita corretamente usando São Paulo timezone
      const dateString = createDateKeyInSaoPaulo(filterDate);
      matchesDate = indicator.date === dateString;
    }
    const matchesDaysLate = !filterDaysLate || indicator.days_late.toString().includes(filterDaysLate);
    return matchesDate && matchesDaysLate;
  });

  const openNewDialog = () => {
    setEditingId(null);
    setSelectedButtons({});
    form.reset({
      date: new Date(),
      days_late: 0,
      messages_sent_dispatches: 0,
      messages_sent: 0,
      messages_delivered: 0,
      messages_read: 0,
      messages_error: 0,
      button_clicks: {},
    });
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Dados Manuais</h2>
          <p className="text-muted-foreground">
            Cadastro manual de indicadores de desempenho
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Registro
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingId ? 'Editar Registro' : 'Novo Registro'}
              </DialogTitle>
              <DialogDescription>
                Preencha os dados de desempenho para a data e faixa de atraso especificadas
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Data</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  'w-full pl-3 text-left font-normal',
                                  !field.value && 'text-muted-foreground'
                                )}
                              >
                                {field.value ? (
                                  format(field.value, 'dd/MM/yyyy', { locale: ptBR })
                                ) : (
                                  <span>Selecionar data</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => {
                                if (date) {
                                  // Garantir que a data seja preservada no timezone de São Paulo
                                  const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                                  field.onChange(saoPauloDate);
                                } else {
                                  field.onChange(undefined);
                                }
                              }}
                              initialFocus
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="days_late"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dias em atraso</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Ex: 1, 7, 15, 90"
                            value={field.value || ''}
                            onChange={async (e) => {
                              const value = e.target.value;
                              const daysLate = value === '' ? 0 : parseInt(value) || 0;
                              field.onChange(daysLate);
                              
                              // Buscar automaticamente a quantidade de disparos
                              if (daysLate > 0) {
                                const dispatchCount = await fetchDispatchCount(daysLate);
                                form.setValue('messages_sent_dispatches', dispatchCount);
                                setAutoDispatches(dispatchCount);
                                
                                // Recalcular mensagens de erro
                                const metaValue = form.getValues('messages_sent');
                                const errorCount = calculateErrorMessages(dispatchCount, metaValue);
                                form.setValue('messages_error', errorCount);
                              }
                            }}
                            min="0"
                            step="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="messages_sent_dispatches"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mensagens enviadas (disparos)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              const dispatches = value === '' ? 0 : parseInt(value) || 0;
                              field.onChange(dispatches);
                              
                              // Recalcular mensagens de erro
                              const metaValue = form.getValues('messages_sent');
                              const errorCount = calculateErrorMessages(dispatches, metaValue);
                              form.setValue('messages_error', errorCount);
                            }}
                            min="0"
                            step="1"
                            readOnly
                            className="bg-muted"
                          />
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-muted-foreground">
                          Preenchido automaticamente com base nos dias em atraso
                        </p>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="messages_sent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mensagens enviadas (meta)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              const meta = value === '' ? 0 : parseInt(value) || 0;
                              field.onChange(meta);
                              
                              // Recalcular mensagens de erro
                              const dispatchesValue = form.getValues('messages_sent_dispatches');
                              const errorCount = calculateErrorMessages(dispatchesValue, meta);
                              form.setValue('messages_error', errorCount);
                            }}
                            min="0"
                            step="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="messages_delivered"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mensagens entregues</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? 0 : parseInt(value) || 0);
                            }}
                            min="0"
                            step="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="messages_read"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mensagens lidas</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? 0 : parseInt(value) || 0);
                            }}
                            min="0"
                            step="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="messages_error"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mensagens de erro</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? 0 : parseInt(value) || 0);
                            }}
                            min="0"
                            step="1"
                            className="bg-muted"
                          />
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-muted-foreground">
                          Calculado automaticamente: Disparos - Meta
                        </p>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-3">
                  <FormLabel>Cliques no botão (máximo 2)</FormLabel>
                  <div className="grid grid-cols-1 gap-3">
                    {buttonOptions.map((option) => (
                      <div key={option} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Checkbox
                          checked={option in selectedButtons}
                          disabled={!(option in selectedButtons) && Object.keys(selectedButtons).length >= 2}
                          onCheckedChange={(checked) => handleButtonToggle(option, checked as boolean)}
                        />
                        <Label className="flex-1 text-sm font-normal">
                          {option}
                        </Label>
                        {option in selectedButtons && (
                          <div className="flex items-center space-x-2">
                            <Label className="text-xs text-muted-foreground">Cliques:</Label>
                            <Input
                              type="number"
                              min="0"
                              value={selectedButtons[option] || ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                handleButtonValueChange(option, value === '' ? 0 : parseInt(value) || 0);
                              }}
                              className="w-20 h-8 text-sm"
                              placeholder="0"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Salvando...' : editingId ? 'Atualizar' : 'Salvar'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <MessageReturnImport onImportSuccess={fetchIndicators} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Filtros
          </CardTitle>
          <div className="flex gap-4">
            <div className="flex flex-col space-y-1">
              <Label htmlFor="filter-date">Data</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-[200px] justify-start text-left font-normal',
                      !filterDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filterDate ? format(filterDate, 'dd/MM/yyyy', { locale: ptBR }) : 'Todas as datas'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={filterDate}
                    onSelect={(date) => {
                      if (date) {
                        // Garantir que a data seja preservada no timezone de São Paulo
                        const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                        setFilterDate(saoPauloDate);
                      } else {
                        setFilterDate(null);
                      }
                    }}
                    className="pointer-events-auto"
                  />
                  <div className="p-3 border-t">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setFilterDate(null)}
                      className="w-full"
                    >
                      Limpar filtro
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex flex-col space-y-1">
              <Label htmlFor="filter-days">Dias em atraso</Label>
              <Input
                id="filter-days"
                placeholder="Ex: 7, 15"
                value={filterDaysLate}
                onChange={(e) => setFilterDaysLate(e.target.value)}
                className="w-[150px]"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Dias Atraso</TableHead>
                <TableHead>Disparos</TableHead>
                <TableHead>Meta</TableHead>
                <TableHead>Entregues</TableHead>
                <TableHead>Lidas</TableHead>
                <TableHead>Erros</TableHead>
                <TableHead>Botões</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                   <TableCell colSpan={9} className="text-center py-6">
                    Carregando...
                  </TableCell>
                </TableRow>
              ) : filteredIndicators.length === 0 ? (
                <TableRow>
                   <TableCell colSpan={9} className="text-center py-6">
                    Nenhum registro encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredIndicators.map((indicator) => (
                  <TableRow key={indicator.id}>
                     <TableCell>
                       {format(createDateFromKeyInSaoPaulo(indicator.date), 'dd/MM/yyyy', { locale: ptBR })}
                     </TableCell>
                     <TableCell>{indicator.days_late}</TableCell>
                     <TableCell>
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                          {formatNumberBR(indicator.messages_sent_dispatches || 0)}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatNumberBR(indicator.messages_sent)}</TableCell>
                      <TableCell>{formatNumberBR(indicator.messages_delivered)}</TableCell>
                      <TableCell>{formatNumberBR(indicator.messages_read)}</TableCell>
                      <TableCell>
                        <Badge variant="destructive" className="text-xs">
                          {formatNumberBR(indicator.messages_error)}
                        </Badge>
                     </TableCell>
                     <TableCell>
                       <div className="flex flex-wrap gap-1">
                         {indicator.button_clicks.map((button, index) => (
                           <Badge key={index} variant="secondary" className="text-xs">
                             {button}
                           </Badge>
                         ))}
                       </div>
                     </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(indicator)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openDeleteConfirmation(indicator.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Totais */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Totais Gerais</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Enviadas Disparos</p>
              <p className="text-2xl font-bold text-primary">
                {formatNumberBR(filteredIndicators.reduce((sum, indicator) => sum + (indicator.messages_sent_dispatches || 0), 0))}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Enviados Meta</p>
              <p className="text-2xl font-bold text-primary">
                {formatNumberBR(filteredIndicators.reduce((sum, indicator) => sum + indicator.messages_sent, 0))}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Entregues</p>
              <p className="text-2xl font-bold text-green-600">
                {formatNumberBR(filteredIndicators.reduce((sum, indicator) => sum + indicator.messages_delivered, 0))}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Lidas</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatNumberBR(filteredIndicators.reduce((sum, indicator) => sum + indicator.messages_read, 0))}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Não Entregues</p>
              <p className="text-2xl font-bold text-red-600">
                {formatNumberBR(filteredIndicators.reduce((sum, indicator) => sum + indicator.messages_error, 0))}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Total Botões</p>
              <p className="text-2xl font-bold text-purple-600">
                {formatNumberBR(filteredIndicators.reduce((sum, indicator) => {
                  const buttonTotal = indicator.button_clicks.reduce((buttonSum, click) => {
                    const count = parseInt(click.split(': ')[1]) || 0;
                    return buttonSum + count;
                  }, 0);
                  return sum + buttonTotal;
                }, 0))}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmationDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        onConfirm={handleDelete}
        title="Deseja excluir?"
        description="Este registro será excluído permanentemente."
      />
    </div>
  );
};

export default ManualDataTab;