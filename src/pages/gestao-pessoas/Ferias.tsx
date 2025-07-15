import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Plus, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { SolicitarFeriasDialog } from './components/SolicitarFeriasDialog';
import { AprovarFeriasDialog } from './components/AprovarFeriasDialog';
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
  const [aprovarDialogOpen, setAprovarDialogOpen] = useState(false);
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] = useState<FeriasSolicitacao | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchPessoas = async () => {
    try {
      const { data, error } = await supabase
        .from('pessoas')
        .select('id, nome_completo, foto_url, saldo_ferias, user_id')
        .order('nome_completo');

      if (error) throw error;
      setPessoas(data || []);
      
      // Encontrar a pessoa do usuário logado
      const pessoaUsuario = data?.find(p => p.user_id === user?.id);
      if (pessoaUsuario && !pessoaSelecionada) {
        setPessoaSelecionada(pessoaUsuario);
      } else if (data && data.length > 0 && !pessoaSelecionada) {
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

  const fetchHistoricoFerias = async (pessoaId: string) => {
    try {
      const { data, error } = await supabase
        .from('ferias_historico')
        .select('*')
        .eq('pessoa_id', pessoaId)
        .order('data_inicio', { ascending: false });

      if (error) throw error;
      setHistoricoFerias(data || []);
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
    }
  };

  const fetchSolicitacoes = async () => {
    try {
      const { data, error } = await supabase
        .from('ferias_solicitacoes')
        .select(`
          *,
          pessoa:pessoas!inner (
            nome_completo,
            foto_url
          )
        `)
        .order('created_at', { ascending: false });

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
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (pessoaSelecionada) {
      fetchHistoricoFerias(pessoaSelecionada.id);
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

  const handleDeleteSolicitacao = async (id: string) => {
    try {
      const { error } = await supabase
        .from('ferias_solicitacoes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Solicitação excluída com sucesso.",
      });

      fetchSolicitacoes();
    } catch (error) {
      console.error('Erro ao excluir solicitação:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a solicitação.",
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

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {labels[status as keyof typeof labels] || status}
      </Badge>
    );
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
        'paulo.souza@cayena.com': 'Paulo Brenner',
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
        pessoaUsuario = pessoas.find(p => 
          p.nome_completo.toLowerCase().includes(nomeDoEmail.toLowerCase())
        );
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
    
    return [
      { 
        name: 'Dias disponíveis', 
        value: diasDisponiveis, 
        color: '#10b981',
        percentage: Math.round((diasDisponiveis / 30) * 100)
      },
      { 
        name: 'Dias utilizados', 
        value: diasUtilizados, 
        color: '#f59e0b',
        percentage: Math.round((diasUtilizados / 30) * 100)
      }
    ];
  };

  // Tooltip customizado para o gráfico
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            {data.value} dias ({data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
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
        <h1 className="text-3xl font-bold">Controle de Férias</h1>
        {/* Botão principal de solicitar férias - sempre visível para usuários logados */}
        <Button
          onClick={() => {
            // Encontrar a pessoa do usuário logado
            const pessoaUsuario = encontrarPessoaDoUsuario();
            if (pessoaUsuario) {
              setPessoaSelecionada(pessoaUsuario);
              setSolicitarDialogOpen(true);
            }
          }}
          size="lg"
          className="bg-gradient-to-r from-primary to-primary-hover hover:scale-105 transition-all duration-300 shadow-lg"
        >
          <Plus className="h-5 w-5 mr-2" />
          Solicitar Minhas Férias
        </Button>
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
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {pessoaSelecionada && (
            <div className="grid md:grid-cols-2 gap-6">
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
                          <Pie
                            data={getGraficoData(pessoaSelecionada)}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={95}
                            dataKey="value"
                            strokeWidth={3}
                            animationBegin={0}
                            animationDuration={800}
                          >
                            {getGraficoData(pessoaSelecionada).map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={entry.color} 
                                stroke="white"
                                className="transition-all duration-300 hover:opacity-80"
                              />
                            ))}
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
                        <span>{Math.round(((30 - pessoaSelecionada.saldo_ferias) / 30) * 100)}% utilizado</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-amber-500 h-2 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${((30 - pessoaSelecionada.saldo_ferias) / 30) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  
                  {podeRequisitarFerias(pessoaSelecionada) ? (
                    <Button
                      onClick={() => setSolicitarDialogOpen(true)}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Solicitar Férias
                    </Button>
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
                  <CardTitle>Histórico de Férias</CardTitle>
                </CardHeader>
                <CardContent>
                  {historicoFerias.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">
                      Nenhuma entrada no histórico
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {historicoFerias.map((entrada) => (
                        <div key={entrada.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium">
                              {format(new Date(entrada.data_inicio), 'dd/MM/yyyy')} - {format(new Date(entrada.data_fim), 'dd/MM/yyyy')}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {entrada.total_dias} dias ({entrada.tipo})
                            </p>
                            {entrada.observacoes && (
                              <p className="text-xs text-muted-foreground mt-1">{entrada.observacoes}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="solicitacoes">
          <Card>
            <CardHeader>
              <CardTitle>Solicitações de Férias</CardTitle>
            </CardHeader>
            <CardContent>
              {solicitacoes.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Nenhuma solicitação encontrada
                </p>
              ) : (
                <div className="space-y-4">
                  {solicitacoes.map((solicitacao) => (
                    <div key={solicitacao.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={solicitacao.pessoa.foto_url || ''} />
                          <AvatarFallback>{getInitials(solicitacao.pessoa.nome_completo)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{solicitacao.pessoa.nome_completo}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(solicitacao.data_inicio), 'dd/MM/yyyy')} - {format(new Date(solicitacao.data_fim), 'dd/MM/yyyy')}
                          </p>
                          <p className="text-sm text-muted-foreground">{solicitacao.total_dias} dias</p>
                          {solicitacao.observacoes && (
                            <p className="text-xs text-muted-foreground mt-1">{solicitacao.observacoes}</p>
                          )}
                          {solicitacao.motivo_reprovacao && (
                            <p className="text-xs text-destructive mt-1">
                              Motivo: {solicitacao.motivo_reprovacao}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(solicitacao.status)}
                        {solicitacao.status === 'em_analise' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => {
                                setSolicitacaoSelecionada(solicitacao);
                                setAprovarDialogOpen(true);
                              }}
                            >
                              Avaliar
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteSolicitacao(solicitacao.id)}
                            >
                              Excluir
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
        </TabsContent>
      </Tabs>

      {/* Diálogo de solicitação - sempre disponível para o usuário logado */}
      {(() => {
        const pessoaParaSolicitar = encontrarPessoaDoUsuario();
        
        return pessoaParaSolicitar ? (
          <SolicitarFeriasDialog
            open={solicitarDialogOpen}
            onOpenChange={setSolicitarDialogOpen}
            pessoa={pessoaParaSolicitar}
            onSuccess={() => {
              fetchSolicitacoes();
              fetchPessoas();
              setSolicitarDialogOpen(false);
            }}
          />
        ) : null;
      })()}

      {solicitacaoSelecionada && (
        <AprovarFeriasDialog
          open={aprovarDialogOpen}
          onOpenChange={setAprovarDialogOpen}
          solicitacao={solicitacaoSelecionada}
          onSuccess={() => {
            fetchSolicitacoes();
            fetchPessoas();
            if (pessoaSelecionada) {
              fetchHistoricoFerias(pessoaSelecionada.id);
            }
            setAprovarDialogOpen(false);
            setSolicitacaoSelecionada(null);
          }}
        />
      )}
    </div>
  );
}