import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { AddDayOffDialog } from './components/AddDayOffDialog';

interface Pessoa {
  id: string;
  nome_completo: string;
  foto_url: string | null;
}

interface DayOff {
  id: string;
  pessoa_id: string;
  data_trabalhada: string;
  nome_feriado: string;
  compensado: boolean;
  pessoa: {
    nome_completo: string;
    foto_url: string | null;
  };
}

export function DayOff() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [pessoaSelecionada, setPessoaSelecionada] = useState<Pessoa | null>(null);
  const [dayOffs, setDayOffs] = useState<DayOff[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ data_trabalhada: '', nome_feriado: '', compensado: false });
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchPessoas = async () => {
    try {
      const { data, error } = await supabase
        .from('pessoas')
        .select('id, nome_completo, foto_url')
        .order('nome_completo');

      if (error) throw error;
      setPessoas(data || []);
      if (data && data.length > 0 && !pessoaSelecionada) {
        setPessoaSelecionada(data[0]);
      }
    } catch (error) {
      console.error('Erro ao buscar pessoas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar a lista de pessoas.",
        variant: "destructive"
      });
    }
  };

  const fetchDayOffs = async (pessoaId?: string) => {
    try {
      let query = supabase
        .from('dayoff')
        .select(`
          *,
          pessoa:pessoas!inner (
            nome_completo,
            foto_url
          )
        `)
        .order('data_trabalhada', { ascending: false });

      if (pessoaId) {
        query = query.eq('pessoa_id', pessoaId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setDayOffs(data || []);
    } catch (error) {
      console.error('Erro ao buscar day offs:', error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchPessoas();
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (pessoaSelecionada) {
      fetchDayOffs(pessoaSelecionada.id);
    } else {
      fetchDayOffs();
    }
  }, [pessoaSelecionada]);

  const getInitials = (nome: string) => {
    return nome
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const handleEdit = (dayOff: DayOff) => {
    setEditingId(dayOff.id);
    setEditForm({
      data_trabalhada: dayOff.data_trabalhada,
      nome_feriado: dayOff.nome_feriado,
      compensado: dayOff.compensado
    });
  };

  const handleSave = async (id: string) => {
    try {
      const { error } = await supabase
        .from('dayoff')
        .update({
          data_trabalhada: editForm.data_trabalhada,
          nome_feriado: editForm.nome_feriado,
          compensado: editForm.compensado
        })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Day off atualizado com sucesso.",
      });

      setEditingId(null);
      fetchDayOffs(pessoaSelecionada?.id);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o day off.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('dayoff')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Day off excluído com sucesso.",
      });

      fetchDayOffs(pessoaSelecionada?.id);
    } catch (error) {
      console.error('Erro ao excluir:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o day off.",
        variant: "destructive"
      });
    }
  };

  const toggleCompensado = async (id: string, compensado: boolean) => {
    try {
      const { error } = await supabase
        .from('dayoff')
        .update({ compensado: !compensado })
        .eq('id', id);

      if (error) throw error;

      fetchDayOffs(pessoaSelecionada?.id);
    } catch (error) {
      console.error('Erro ao atualizar compensação:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Controle de Day Off</h1>
        <Button onClick={() => setAddDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Day Off
        </Button>
      </div>

      {/* Seleção de pessoa */}
      <Card>
        <CardHeader>
          <CardTitle>Filtrar por Pessoa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 items-center mb-4">
            <Button
              variant={!pessoaSelecionada ? "default" : "outline"}
              onClick={() => setPessoaSelecionada(null)}
              size="sm"
            >
              Todos
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {pessoas.map((pessoa) => (
              <button
                key={pessoa.id}
                onClick={() => setPessoaSelecionada(pessoa)}
                className={`p-3 rounded-lg border transition-colors text-center ${
                  pessoaSelecionada?.id === pessoa.id
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:bg-muted'
                }`}
              >
                <Avatar className="w-12 h-12 mx-auto mb-2">
                  <AvatarImage src={pessoa.foto_url || ''} />
                  <AvatarFallback>{getInitials(pessoa.nome_completo)}</AvatarFallback>
                </Avatar>
                <p className="text-sm font-medium">{pessoa.nome_completo.split(' ')[0]}</p>
                <p className="text-xs text-muted-foreground">
                  {dayOffs.filter(d => d.pessoa_id === pessoa.id && !d.compensado).length} day offs
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lista de Day Offs */}
      <Card>
        <CardHeader>
          <CardTitle>
            {pessoaSelecionada 
              ? `Day Offs - ${pessoaSelecionada.nome_completo}`
              : 'Todos os Day Offs'
            }
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dayOffs.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              {pessoaSelecionada 
                ? 'Nenhum day off registrado para esta pessoa'
                : 'Nenhum day off encontrado'
              }
            </p>
          ) : (
            <div className="space-y-4">
              {dayOffs.map((dayOff) => (
                <div key={dayOff.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4 flex-1">
                    {!pessoaSelecionada && (
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={dayOff.pessoa.foto_url || ''} />
                        <AvatarFallback>{getInitials(dayOff.pessoa.nome_completo)}</AvatarFallback>
                      </Avatar>
                    )}
                    
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      {!pessoaSelecionada && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Pessoa</Label>
                          <p className="font-medium">{dayOff.pessoa.nome_completo}</p>
                        </div>
                      )}
                      
                      <div className={!pessoaSelecionada ? 'md:col-start-2' : ''}>
                        <Label className="text-xs text-muted-foreground">Data Trabalhada</Label>
                        {editingId === dayOff.id ? (
                          <Input
                            type="date"
                            value={editForm.data_trabalhada}
                            onChange={(e) => setEditForm({...editForm, data_trabalhada: e.target.value})}
                            className="h-8"
                          />
                        ) : (
                          <p className="font-medium">{(() => {
                            const [year, month, day] = dayOff.data_trabalhada.split('-').map(Number);
                            return format(new Date(year, month - 1, day), 'dd/MM/yyyy');
                          })()}</p>
                        )}
                      </div>
                      
                      <div>
                        <Label className="text-xs text-muted-foreground">Feriado</Label>
                        {editingId === dayOff.id ? (
                          <Input
                            value={editForm.nome_feriado}
                            onChange={(e) => setEditForm({...editForm, nome_feriado: e.target.value})}
                            className="h-8"
                          />
                        ) : (
                          <p className="font-medium">{dayOff.nome_feriado}</p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground">Compensado</Label>
                        {editingId === dayOff.id ? (
                          <Checkbox
                            checked={editForm.compensado}
                            onCheckedChange={(checked) => setEditForm({...editForm, compensado: checked as boolean})}
                          />
                        ) : (
                          <Checkbox
                            checked={dayOff.compensado}
                            onCheckedChange={() => toggleCompensado(dayOff.id, dayOff.compensado)}
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {editingId === dayOff.id ? (
                      <>
                        <Button size="sm" onClick={() => handleSave(dayOff.id)}>
                          <Save className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(dayOff)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(dayOff.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddDayOffDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        pessoas={pessoas}
        onSuccess={() => {
          fetchDayOffs(pessoaSelecionada?.id);
          setAddDialogOpen(false);
        }}
      />
    </div>
  );
}