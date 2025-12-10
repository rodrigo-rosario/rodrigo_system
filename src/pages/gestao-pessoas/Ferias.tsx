import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Plus, User, Trash2, Settings } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { SolicitarFeriasDialog } from './components/SolicitarFeriasDialog';
import { LancarFeriasDialog } from './components/LancarFeriasDialog';
import { AprovarFeriasDialog } from './components/AprovarFeriasDialog';
import { AjustarSaldoFeriasDialog } from './components/AjustarSaldoFeriasDialog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
interface Pessoa {
  id: string;
  nome_completo: string;
  foto_url: string | null;
  saldo_ferias: number;
  user_id: string | null;
}
interface FeriasHistorico {
  id: string;
  pessoa_id: string;
  data_inicio: string;
  data_fim: string;
  total_dias: number;
  tipo: string;
  observacoes: string | null;
  created_at: string;
}
interface FeriasSolicitacao {
  id: string;
  pessoa_id: string;
  data_inicio: string;
  data_fim: string;
  total_dias: number;
  status: string;
  motivo_reprovacao: string | null;
  observacoes: string | null;
  created_at: string;
  pessoa: {
    nome_completo: string;
    foto_url: string | null;
  };
}
export function Ferias() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [pessoaSelecionada, setPessoaSelecionada] = useState<Pessoa | null>(null);
  const [historicoFerias, setHistoricoFerias] = useState<FeriasHistorico[]>([]);
  const [solicitacoes, setSolicitacoes] = useState<FeriasSolicitacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [solicitarDialogOpen, setSolicitarDialogOpen] = useState(false);
  const [lancarDialogOpen, setLancarDialogOpen] = useState(false);
  const [ajustarSaldoDialogOpen, setAjustarSaldoDialogOpen] = useState(false);
  const [aprovarDialogOpen, setAprovarDialogOpen] = useState(false);
  const [canManageFerias, setCanManageFerias] = useState(false);
  const [filtroAno, setFiltroAno] = useState<number>(new Date().getFullYear());
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] = useState<FeriasSolicitacao | null>(null);
  const {
    toast
  } = useToast();
  const {
    user
  } = useAuth();
  const fetchPessoas = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('pessoas').select('id, nome_completo, foto_url, saldo_ferias, user_id').order('nome_completo');
      if (error) throw error;
      setPessoas(data || []);

      // Se já existe uma pessoa selecionada, atualizar com os dados mais recentes
      if (pessoaSelecionada && data) {
        const pessoaAtualizada = data.find(p => p.id === pessoaSelecionada.id);
        if (pessoaAtualizada) {
          setPessoaSelecionada(pessoaAtualizada);
        }
      } 
      // Se não há pessoa selecionada, encontrar a pessoa do usuário logado
      else if (data) {
        const pessoaUsuario = data.find(p => p.user_id === user?.id);
        if (pessoaUsuario) {
          setPessoaSelecionada(pessoaUsuario);
        } else if (data.length > 0) {
          setPessoaSelecionada(data[0]);
        }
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
  const fetchHistoricoFerias = async (pessoaId: string) => {
    try {
      // Buscar histórico com filtro de ano
      const anoInicio = `${filtroAno}-01-01`;
      const anoFim = `${filtroAno}-12-31`;
      
      const {
        data,
        error
      } = await supabase
        .from('ferias_historico')
        .select('*')
        .eq('pessoa_id', pessoaId)
        .gte('data_inicio', anoInicio)
        .lte('data_inicio', anoFim)
        .order('data_inicio', {
          ascending: false
        });
      if (error) throw error;
      setHistoricoFerias(data || []);
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
    }
  };
  const fetchSolicitacoes = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('ferias_solicitacoes').select(`
          *,
          pessoa:pessoas!inner (
            nome_completo,
            foto_url
          )
        `).order('created_at', {
        ascending: false
      });
      if (error) throw error;
      setSolicitacoes(data || []);
    } catch (error) {
      console.error('Erro ao buscar solicitações:', error);
    }
  };
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchPessoas();
      await fetchSolicitacoes();
      
      // Verificar se o usuário pode gerenciar férias
      const { data: { user } } = await supabase.auth.getUser();
      const canManage = user?.email === 'paulo.souza@cayena.com' || user?.email === 'jessica@cayena.com';
      setCanManageFerias(canManage);
      
      setLoading(false);
    };
    loadData();
  }, []);
  useEffect(() => {
    if (pessoaSelecionada) {
      fetchHistoricoFerias(pessoaSelecionada.id);
    }
  }, [pessoaSelecionada, filtroAno]);
  useEffect(() => {
    if (!pessoaSelecionada?.id) return;

    const channel = supabase
      .channel(`pessoas-updates-${pessoaSelecionada.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'pessoas',
        filter: `id=eq.${pessoaSelecionada.id}`,
      }, (payload) => {
        const novoSaldo = (payload.new as any)?.saldo_ferias;
        if (typeof novoSaldo === 'number') {
          setPessoaSelecionada(prev => prev ? { ...prev, saldo_ferias: novoSaldo } : prev);
        }
        // Atualiza a lista para refletir alterações em outros campos
        fetchPessoas();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [pessoaSelecionada?.id]);

  const getInitials = (nome: string) => {
    return nome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };
  const handleDeleteSolicitacao = async (solicitacao: FeriasSolicitacao) => {
    const statusTexto = solicitacao.status === 'aprovado' ? 'aprovada' : 
                       solicitacao.status === 'reprovado' ? 'reprovada' : 'em análise';
    
    if (!confirm(`Tem certeza que deseja excluir esta solicitação ${statusTexto}?`)) {
      return;
    }

    try {
      // Remover imediatamente da lista local para feedback instantâneo
      setSolicitacoes(prev => prev.filter(s => s.id !== solicitacao.id));

      // Se a solicitação foi aprovada, devolver os dias ao saldo
      if (solicitacao.status === 'aprovado') {
        const { data: pessoa, error: pessoaError } = await supabase
          .from('pessoas')
          .select('saldo_ferias')
          .eq('id', solicitacao.pessoa_id)
          .maybeSingle();

        if (pessoaError) throw pessoaError;
        
        if (pessoa) {
          // Devolver os dias ao saldo
          const novoSaldo = (pessoa.saldo_ferias || 0) + solicitacao.total_dias;
          const { error: updateError } = await supabase
            .from('pessoas')
            .update({ saldo_ferias: novoSaldo })
            .eq('id', solicitacao.pessoa_id);

          if (updateError) throw updateError;

          // Remover do histórico se existir
          await supabase
            .from('ferias_historico')
            .delete()
            .eq('pessoa_id', solicitacao.pessoa_id)
            .gte('data_inicio', solicitacao.data_inicio)
            .lte('data_fim', solicitacao.data_fim)
            .eq('tipo', 'ferias');
        }
      }

      // Excluir a solicitação do banco
      const { error: deleteError } = await supabase
        .from('ferias_solicitacoes')
        .delete()
        .eq('id', solicitacao.id);

      if (deleteError) throw deleteError;

      toast({
        title: "Sucesso",
        description: solicitacao.status === 'aprovado' 
          ? `Solicitação excluída e ${solicitacao.total_dias} dias devolvidos ao saldo.`
          : "Solicitação excluída com sucesso."
      });

      // Recarregar apenas os dados necessários (não solicitações, pois já removemos localmente)
      await fetchPessoas();
      
      // Recarregar pessoa selecionada e histórico
      if (pessoaSelecionada) {
        const { data: pessoaAtualizada } = await supabase
          .from('pessoas')
          .select('id, nome_completo, foto_url, saldo_ferias, user_id')
          .eq('id', pessoaSelecionada.id)
          .maybeSingle();
        
        if (pessoaAtualizada) {
          setPessoaSelecionada(pessoaAtualizada);
        }
        
        await fetchHistoricoFerias(pessoaSelecionada.id);
      }
    } catch (error) {
      console.error('Erro ao excluir solicitação:', error);
      
      // Recarregar solicitações em caso de erro para garantir consistência
      await fetchSolicitacoes();
      
      toast({
        title: "Erro",
        description: "Não foi possível excluir a solicitação.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteHistorico = async (historico: FeriasHistorico) => {
    if (!confirm(`Tem certeza que deseja excluir este registro de férias (${historico.total_dias} dias)?`)) {
      return;
    }

    try {
      // Buscar a pessoa relacionada
      const { data: pessoa, error: pessoaError } = await supabase
        .from('pessoas')
        .select('saldo_ferias')
        .eq('id', historico.pessoa_id)
        .single();

      if (pessoaError) throw pessoaError;

      // Excluir o registro do histórico
      const { error: deleteError } = await supabase
        .from('ferias_historico')
        .delete()
        .eq('id', historico.id);

      if (deleteError) throw deleteError;

      // Devolver os dias ao saldo de férias
      const novoSaldo = (pessoa.saldo_ferias || 0) + historico.total_dias;
      const { error: updateError } = await supabase
        .from('pessoas')
        .update({ saldo_ferias: novoSaldo })
        .eq('id', historico.pessoa_id);

      if (updateError) throw updateError;

      toast({
        title: "Sucesso",
        description: `Férias excluídas. ${historico.total_dias} dias devolvidos ao saldo.`
      });

      // Atualizar dados
      await fetchPessoas();
      if (pessoaSelecionada) {
        const { data: pessoaAtualizada } = await supabase
          .from('pessoas')
          .select('id, nome_completo, foto_url, saldo_ferias, user_id')
          .eq('id', pessoaSelecionada.id)
          .single();
        
        if (pessoaAtualizada) {
          setPessoaSelecionada(pessoaAtualizada);
        }
        
        await fetchHistoricoFerias(pessoaSelecionada.id);
      }
    } catch (error) {
      console.error('Erro ao excluir histórico:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o registro de férias.",
        variant: "destructive"
      });
    }
  };
  const getStatusBadge = (status: string) => {
    const variants = {
      'em_analise': 'secondary',
      'aprovado': 'default',
      'reprovado': 'destructive'
    } as const;
    const labels = {
      'em_analise': 'Em Análise',
      'aprovado': 'Aprovado',
      'reprovado': 'Reprovado'
    };
    return <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {labels[status as keyof typeof labels] || status}
      </Badge>;
  };

  // Função para encontrar a pessoa do usuário logado
  const encontrarPessoaDoUsuario = (): Pessoa | null => {
    if (!user?.id) return null;

    // Primeiro tenta encontrar por user_id (vinculação direta)
    let pessoaUsuario = pessoas.find(p => p.user_id === user.id);

    // Se não encontrar por user_id, cria mapeamento baseado no email
    if (!pessoaUsuario && user.email) {
      console.log('🔍 Tentando mapear por email:', user.email);

      // Mapping manual para emails conhecidos
      const emailMapping: Record<string, string> = {
        'paulo.souza@cayena.com': 'Paulo Brenner'
        // Adicione outros mapeamentos aqui conforme necessário
      };
      const nomeEsperado = emailMapping[user.email];
      if (nomeEsperado) {
        pessoaUsuario = pessoas.find(p => p.nome_completo.toLowerCase().includes(nomeEsperado.toLowerCase()));
        console.log('✅ Pessoa encontrada por mapeamento:', pessoaUsuario?.nome_completo);
      }

      // Se ainda não encontrou, tenta encontrar pelo primeiro nome do email
      if (!pessoaUsuario) {
        const nomeDoEmail = user.email.split('@')[0].split('.')[0]; // 'paulo' de 'paulo.souza@cayena.com'
        pessoaUsuario = pessoas.find(p => p.nome_completo.toLowerCase().includes(nomeDoEmail.toLowerCase()));
        console.log('🎯 Tentativa por primeiro nome do email:', nomeDoEmail, '-> Encontrado:', pessoaUsuario?.nome_completo);
      }
    }
    return pessoaUsuario || null;
  };

  // Verificar se o usuário pode solicitar férias (apenas para si mesmo)
  const podeRequisitarFerias = (pessoa: Pessoa) => {
    return pessoa.user_id === user?.id;
  };

  // Dados para o gráfico de rosca
  const getGraficoData = (pessoa: Pessoa) => {
    const diasUtilizados = 30 - (pessoa.saldo_ferias || 0);
    const diasDisponiveis = pessoa.saldo_ferias || 0;
    return [{
      name: 'Dias disponíveis',
      value: diasDisponiveis,
      color: '#10b981',
      percentage: Math.round(diasDisponiveis / 30 * 100)
    }, {
      name: 'Dias utilizados',
      value: diasUtilizados,
      color: '#f59e0b',
      percentage: Math.round(diasUtilizados / 30 * 100)
    }];
  };

  // Tooltip customizado para o gráfico
  const CustomTooltip = ({
    active,
    payload
  }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            {data.value} dias ({data.percentage}%)
          </p>
        </div>;
    }
    return null;
  };
  if (loading) {
    return <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>;
  }
  return <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Controle de Férias</h1>
        {/* Botão principal de solicitar férias - sempre visível para usuários logados */}
        
      </div>

      <Tabs defaultValue="ferias" className="space-y-6">
        <TabsList>
          <TabsTrigger value="ferias">Painel de Férias</TabsTrigger>
          <TabsTrigger value="solicitacoes">Solicitações</TabsTrigger>
        </TabsList>

        <TabsContent value="ferias" className="space-y-6">
          {/* Seleção de pessoa */}
          <Card>
            <CardHeader>
              <CardTitle>Selecionar Pessoa</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {pessoas.map(pessoa => <button key={pessoa.id} onClick={() => setPessoaSelecionada(pessoa)} className={`p-3 rounded-lg border transition-colors text-center ${pessoaSelecionada?.id === pessoa.id ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted'}`}>
                    <Avatar className="w-12 h-12 mx-auto mb-2">
                      <AvatarImage src={pessoa.foto_url || ''} />
                      <AvatarFallback>{getInitials(pessoa.nome_completo)}</AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-medium">{pessoa.nome_completo.split(' ')[0]}</p>
                  </button>)}
              </div>
            </CardContent>
          </Card>

          {pessoaSelecionada && <div className="grid md:grid-cols-2 gap-6">
              {/* Dados da pessoa selecionada */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={pessoaSelecionada.foto_url || ''} />
                      <AvatarFallback>{getInitials(pessoaSelecionada.nome_completo)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{pessoaSelecionada.nome_completo}</p>
                      <p className="text-sm text-muted-foreground">
                        Saldo: {pessoaSelecionada.saldo_ferias} dias
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Gráfico de rosca refinado */}
                  <div className="flex flex-col items-center">
                    <div className="relative w-56 h-56 group">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={getGraficoData(pessoaSelecionada)} cx="50%" cy="50%" innerRadius={60} outerRadius={95} dataKey="value" strokeWidth={3} animationBegin={0} animationDuration={800}>
                            {getGraficoData(pessoaSelecionada).map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="white" className="transition-all duration-300 hover:opacity-80" />)}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                      
                      {/* Texto central do gráfico com gradiente */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="text-center bg-background/80 rounded-full p-4 backdrop-blur-sm border border-border/20">
                          <div className="text-3xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
                            {pessoaSelecionada.saldo_ferias}
                          </div>
                          <div className="text-sm text-muted-foreground font-medium">
                            dias restantes
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            de 30 dias totais
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Legenda refinada com cards */}
                    <div className="grid grid-cols-2 gap-3 mt-6 w-full">
                      <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3 transition-all duration-300 hover:shadow-md">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                          <div>
                            <div className="text-sm font-medium text-green-700 dark:text-green-300">Disponíveis</div>
                            <div className="text-lg font-bold text-green-800 dark:text-green-200">
                              {pessoaSelecionada.saldo_ferias} dias
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 transition-all duration-300 hover:shadow-md">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                          <div>
                            <div className="text-sm font-medium text-amber-700 dark:text-amber-300">Utilizados</div>
                            <div className="text-lg font-bold text-amber-800 dark:text-amber-200">
                              {30 - (pessoaSelecionada.saldo_ferias || 0)} dias
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Indicador de progresso */}
                    <div className="w-full mt-4">
                      <div className="flex justify-between text-xs text-muted-foreground mb-2">
                        <span>Progresso anual</span>
                        <span>{Math.round((30 - pessoaSelecionada.saldo_ferias) / 30 * 100)}% utilizado</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="bg-gradient-to-r from-green-500 to-amber-500 h-2 rounded-full transition-all duration-1000 ease-out" style={{
                      width: `${(30 - pessoaSelecionada.saldo_ferias) / 30 * 100}%`
                    }}></div>
                      </div>
                    </div>
                  </div>
                  
                  {podeRequisitarFerias(pessoaSelecionada) ? (
                    <div className="space-y-2">
                      <Button onClick={() => setSolicitarDialogOpen(true)} className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Solicitar Férias
                      </Button>
                      <Button 
                        onClick={() => setLancarDialogOpen(true)} 
                        variant="outline"
                        className="w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Lançar Férias (Retroativo)
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">
                      Apenas o próprio usuário pode solicitar férias
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Histórico de férias */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Histórico de Férias</CardTitle>
                    <Select value={filtroAno.toString()} onValueChange={(value) => setFiltroAno(parseInt(value))}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Ano" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(ano => (
                          <SelectItem key={ano} value={ano.toString()}>
                            {ano}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  {canManageFerias && pessoaSelecionada && (
                    <div className="mb-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAjustarSaldoDialogOpen(true)}
                        className="w-full"
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        Ajustar Saldo Total
                      </Button>
                    </div>
                  )}
                  {historicoFerias.length === 0 ? <p className="text-muted-foreground text-center py-4">
                      Nenhuma entrada no histórico para {filtroAno}
                    </p> : <div className="space-y-3 max-h-60 overflow-y-auto">
                      {historicoFerias.map(entrada => <div key={entrada.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium">
                              {(() => {
                                const [yearInicio, monthInicio, dayInicio] = entrada.data_inicio.split('-').map(Number);
                                const [yearFim, monthFim, dayFim] = entrada.data_fim.split('-').map(Number);
                                return `${format(new Date(yearInicio, monthInicio - 1, dayInicio), 'dd/MM/yyyy')} - ${format(new Date(yearFim, monthFim - 1, dayFim), 'dd/MM/yyyy')}`;
                              })()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {entrada.total_dias} dias ({entrada.tipo})
                            </p>
                            {entrada.observacoes && <p className="text-xs text-muted-foreground mt-1">{entrada.observacoes}</p>}
                          </div>
                          {canManageFerias && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteHistorico(entrada)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>)}
                    </div>}
                </CardContent>
              </Card>
            </div>}
        </TabsContent>

        <TabsContent value="solicitacoes">
          <Card>
            <CardHeader>
              <CardTitle>Solicitações de Férias</CardTitle>
            </CardHeader>
            <CardContent>
              {solicitacoes.length === 0 ? <p className="text-muted-foreground text-center py-8">
                  Nenhuma solicitação encontrada
                </p> : <div className="space-y-4">
                  {solicitacoes.map(solicitacao => <div key={solicitacao.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={solicitacao.pessoa.foto_url || ''} />
                          <AvatarFallback>{getInitials(solicitacao.pessoa.nome_completo)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{solicitacao.pessoa.nome_completo}</p>
                          <p className="text-sm text-muted-foreground">
                            {(() => {
                              const [yearInicio, monthInicio, dayInicio] = solicitacao.data_inicio.split('-').map(Number);
                              const [yearFim, monthFim, dayFim] = solicitacao.data_fim.split('-').map(Number);
                              return `${format(new Date(yearInicio, monthInicio - 1, dayInicio), 'dd/MM/yyyy')} - ${format(new Date(yearFim, monthFim - 1, dayFim), 'dd/MM/yyyy')}`;
                            })()}
                          </p>
                          <p className="text-sm text-muted-foreground">{solicitacao.total_dias} dias</p>
                          {solicitacao.observacoes && <p className="text-xs text-muted-foreground mt-1">{solicitacao.observacoes}</p>}
                          {solicitacao.motivo_reprovacao && <p className="text-xs text-destructive mt-1">
                              Motivo: {solicitacao.motivo_reprovacao}
                            </p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(solicitacao.status)}
                        {solicitacao.status === 'em_analise' && <>
                            <Button size="sm" onClick={() => {
                      setSolicitacaoSelecionada(solicitacao);
                      setAprovarDialogOpen(true);
                    }}>
                              Avaliar
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDeleteSolicitacao(solicitacao)}>
                              Excluir
                            </Button>
                          </>}
                        {canManageFerias && solicitacao.status === 'aprovado' && (
                          <Button 
                            size="sm" 
                            variant="destructive" 
                            onClick={() => handleDeleteSolicitacao(solicitacao)}
                          >
                            Excluir
                          </Button>
                        )}
                      </div>
                    </div>)}
                </div>}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Diálogo de solicitação - sempre disponível para o usuário logado */}
      {(() => {
        const pessoaParaSolicitar = encontrarPessoaDoUsuario();
        return pessoaParaSolicitar ? (
          <>
            <SolicitarFeriasDialog 
              open={solicitarDialogOpen} 
              onOpenChange={setSolicitarDialogOpen} 
              pessoa={pessoaParaSolicitar} 
              onSuccess={async () => {
                await fetchSolicitacoes();
                await fetchPessoas();
                
                // Recarregar pessoa selecionada com dados atualizados
                if (pessoaSelecionada) {
                  const { data } = await supabase
                    .from('pessoas')
                    .select('id, nome_completo, foto_url, saldo_ferias, user_id')
                    .eq('id', pessoaSelecionada.id)
                    .single();
                  
                  if (data) {
                    setPessoaSelecionada(data);
                  }
                }
                
                setSolicitarDialogOpen(false);
              }} 
            />
            <LancarFeriasDialog
              open={lancarDialogOpen}
              onOpenChange={setLancarDialogOpen}
              pessoa={pessoaParaSolicitar}
              onSuccess={async () => {
                // Recarregar lista de pessoas
                await fetchPessoas();
                
                // Recarregar pessoa selecionada com dados atualizados
                if (pessoaSelecionada) {
                  const { data } = await supabase
                    .from('pessoas')
                    .select('id, nome_completo, foto_url, saldo_ferias, user_id')
                    .eq('id', pessoaSelecionada.id)
                    .single();
                  
                  if (data) {
                    setPessoaSelecionada(data);
                  }
                  
                  // Recarregar histórico
                  await fetchHistoricoFerias(pessoaSelecionada.id);
                }
                
                setLancarDialogOpen(false);
              }}
            />
            {canManageFerias && (
              <AjustarSaldoFeriasDialog
                open={ajustarSaldoDialogOpen}
                onOpenChange={setAjustarSaldoDialogOpen}
                pessoa={pessoaParaSolicitar}
                onSuccess={async () => {
                  // Recarregar lista de pessoas
                  await fetchPessoas();
                  
                  // Recarregar pessoa selecionada com dados atualizados
                  if (pessoaSelecionada) {
                    const { data } = await supabase
                      .from('pessoas')
                      .select('id, nome_completo, foto_url, saldo_ferias, user_id')
                      .eq('id', pessoaSelecionada.id)
                      .single();
                    
                    if (data) {
                      setPessoaSelecionada(data);
                    }
                    
                    // Recarregar histórico
                    await fetchHistoricoFerias(pessoaSelecionada.id);
                  }
                  
                  setAjustarSaldoDialogOpen(false);
                }}
              />
            )}
          </>
        ) : null;
      })()}

      {solicitacaoSelecionada && (
        <AprovarFeriasDialog 
          open={aprovarDialogOpen} 
          onOpenChange={setAprovarDialogOpen} 
          solicitacao={solicitacaoSelecionada} 
          onSuccess={async () => {
            await fetchSolicitacoes();
            await fetchPessoas();
            
            // Recarregar pessoa selecionada com dados atualizados
            if (pessoaSelecionada) {
              const { data } = await supabase
                .from('pessoas')
                .select('id, nome_completo, foto_url, saldo_ferias, user_id')
                .eq('id', pessoaSelecionada.id)
                .single();
              
              if (data) {
                setPessoaSelecionada(data);
              }
              
              await fetchHistoricoFerias(pessoaSelecionada.id);
            }
            
            setAprovarDialogOpen(false);
            setSolicitacaoSelecionada(null);
          }} 
        />
      )}
    </div>;
}