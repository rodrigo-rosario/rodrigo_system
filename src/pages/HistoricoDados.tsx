import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, TrendingUp, Database, Search, Download, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

interface SnapshotHistorico {
  id: string;
  data_snapshot: string;
  total_registros: number;
  total_valor: number;
  total_risco: number;
  media_atraso: number;
  faixa_1_30_dias: number;
  faixa_31_60_dias: number;
  faixa_61_90_dias: number;
  faixa_mais_90_dias: number;
  score_baixo: number;
  score_medio: number;
  score_alto: number;
  valor_ate_1000: number;
  valor_1000_5000: number;
  valor_5000_10000: number;
  valor_acima_10000: number;
  mensagens_enviadas: number;
  mensagens_entregues: number;
  mensagens_lidas: number;
  mensagens_erro: number;
  created_at: string;
}

export default function HistoricoDados() {
  const [snapshots, setSnapshots] = useState<SnapshotHistorico[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredSnapshots, setFilteredSnapshots] = useState<SnapshotHistorico[]>([]);
  const [periodFilter, setPeriodFilter] = useState<string>("30");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetchSnapshots();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [snapshots, periodFilter, dateFrom, dateTo, searchQuery]);

  const fetchSnapshots = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('dados_historicos_snapshots')
        .select('*')
        .order('data_snapshot', { ascending: false });

      if (error) {
        throw error;
      }

      setSnapshots(data || []);
    } catch (error: any) {
      console.error('Erro ao buscar snapshots:', error);
      toast({
        title: "Erro ao carregar dados",
        description: error.message || "Erro desconhecido",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...snapshots];

    // Filtro por período pré-definido
    if (periodFilter && periodFilter !== "custom") {
      const days = parseInt(periodFilter);
      const cutoffDate = subDays(new Date(), days);
      filtered = filtered.filter(snapshot => 
        new Date(snapshot.data_snapshot) >= cutoffDate
      );
    }

    // Filtro por período customizado
    if (periodFilter === "custom" && dateFrom && dateTo) {
      const fromDate = startOfDay(new Date(dateFrom));
      const toDate = endOfDay(new Date(dateTo));
      filtered = filtered.filter(snapshot => {
        const snapshotDate = new Date(snapshot.data_snapshot);
        return snapshotDate >= fromDate && snapshotDate <= toDate;
      });
    }

    // Filtro por busca
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(snapshot =>
        format(new Date(snapshot.data_snapshot), 'dd/MM/yyyy', { locale: ptBR }).includes(query) ||
        snapshot.total_registros.toString().includes(query) ||
        snapshot.total_valor.toFixed(2).includes(query)
      );
    }

    setFilteredSnapshots(filtered);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getPerformanceRate = (enviadas: number, entregues: number) => {
    if (enviadas === 0) return "0";
    return ((entregues / enviadas) * 100).toFixed(1);
  };

  const generateComparisonReport = () => {
    if (filteredSnapshots.length < 2) {
      toast({
        title: "Dados insuficientes",
        description: "É necessário pelo menos 2 snapshots para gerar comparação",
        variant: "destructive"
      });
      return;
    }

    const latest = filteredSnapshots[0];
    const previous = filteredSnapshots[1];

    const csvContent = [
      ["Métrica", "Mais Recente", "Anterior", "Variação", "Variação %"],
      ["Data", format(new Date(latest.data_snapshot), 'dd/MM/yyyy'), format(new Date(previous.data_snapshot), 'dd/MM/yyyy'), "-", "-"],
      ["Total Registros", latest.total_registros, previous.total_registros, latest.total_registros - previous.total_registros, (((latest.total_registros - previous.total_registros) / previous.total_registros) * 100).toFixed(2) + "%"],
      ["Valor Total", formatCurrency(latest.total_valor), formatCurrency(previous.total_valor), formatCurrency(latest.total_valor - previous.total_valor), (((latest.total_valor - previous.total_valor) / previous.total_valor) * 100).toFixed(2) + "%"],
      ["Mensagens Enviadas", latest.mensagens_enviadas, previous.mensagens_enviadas, latest.mensagens_enviadas - previous.mensagens_enviadas, (((latest.mensagens_enviadas - previous.mensagens_enviadas) / previous.mensagens_enviadas) * 100).toFixed(2) + "%"],
      ["Taxa Entrega", getPerformanceRate(latest.mensagens_enviadas, latest.mensagens_entregues) + "%", getPerformanceRate(previous.mensagens_enviadas, previous.mensagens_entregues) + "%", "-", "-"],
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `comparacao_historico_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Histórico de Dados</h1>
        <p className="text-muted-foreground">
          Visualize e compare dados históricos salvos automaticamente por data
        </p>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="period">Período</Label>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Últimos 7 dias</SelectItem>
                  <SelectItem value="30">Últimos 30 dias</SelectItem>
                  <SelectItem value="90">Últimos 90 dias</SelectItem>
                  <SelectItem value="365">Último ano</SelectItem>
                  <SelectItem value="custom">Período customizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {periodFilter === "custom" && (
              <>
                <div>
                  <Label htmlFor="dateFrom">Data inicial</Label>
                  <Input
                    id="dateFrom"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="dateTo">Data final</Label>
                  <Input
                    id="dateTo"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                  />
                </div>
              </>
            )}

            <div>
              <Label htmlFor="search">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Data, registros, valor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={generateComparisonReport} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar Comparação
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Estatísticas Resumidas */}
      {filteredSnapshots.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total de Snapshots</p>
                  <p className="text-2xl font-bold">{filteredSnapshots.length}</p>
                </div>
                <Database className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Período</p>
                  <p className="text-lg font-semibold">
                    {filteredSnapshots.length > 0 && 
                      `${format(new Date(filteredSnapshots[filteredSnapshots.length - 1].data_snapshot), 'dd/MM')} - ${format(new Date(filteredSnapshots[0].data_snapshot), 'dd/MM')}`
                    }
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Maior Volume</p>
                  <p className="text-lg font-semibold">
                    {Math.max(...filteredSnapshots.map(s => s.total_registros)).toLocaleString()}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Maior Valor</p>
                  <p className="text-lg font-semibold">
                    {formatCurrency(Math.max(...filteredSnapshots.map(s => s.total_valor)))}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Lista de Snapshots */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Carregando dados históricos...</p>
          </div>
        ) : filteredSnapshots.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum dado encontrado</h3>
              <p className="text-muted-foreground">
                {snapshots.length === 0 
                  ? "Ainda não há snapshots históricos salvos. Importe e processe dados para gerar histórico automaticamente."
                  : "Nenhum snapshot encontrado para os filtros aplicados."
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredSnapshots.map((snapshot) => (
            <Card key={snapshot.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {format(new Date(snapshot.data_snapshot), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                    </CardTitle>
                    <CardDescription>
                      Snapshot criado em {format(new Date(snapshot.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">
                    {snapshot.total_registros.toLocaleString()} registros
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Dados Gerais */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Dados Gerais</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total de registros:</span>
                        <span className="font-mono">{snapshot.total_registros.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Valor total:</span>
                        <span className="font-mono">{formatCurrency(snapshot.total_valor)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Risco total:</span>
                        <span className="font-mono">{formatCurrency(snapshot.total_risco)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Média de atraso:</span>
                        <span className="font-mono">{snapshot.media_atraso.toFixed(1)} dias</span>
                      </div>
                    </div>
                  </div>

                  {/* Distribuição por Atraso */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Por Atraso</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">1-30 dias:</span>
                        <span className="font-mono">{snapshot.faixa_1_30_dias.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">31-60 dias:</span>
                        <span className="font-mono">{snapshot.faixa_31_60_dias.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">61-90 dias:</span>
                        <span className="font-mono">{snapshot.faixa_61_90_dias.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">+90 dias:</span>
                        <span className="font-mono">{snapshot.faixa_mais_90_dias.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Distribuição por Score */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Por Score</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Baixo (1-2):</span>
                        <span className="font-mono">{snapshot.score_baixo.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Médio (3-4):</span>
                        <span className="font-mono">{snapshot.score_medio.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Alto (5):</span>
                        <span className="font-mono">{snapshot.score_alto.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Performance de Mensagens */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Mensagens</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Enviadas:</span>
                        <span className="font-mono">{snapshot.mensagens_enviadas.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Entregues:</span>
                        <span className="font-mono">{snapshot.mensagens_entregues.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Lidas:</span>
                        <span className="font-mono">{snapshot.mensagens_lidas.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Taxa entrega:</span>
                        <Badge variant={parseFloat(getPerformanceRate(snapshot.mensagens_enviadas, snapshot.mensagens_entregues)) > 80 ? "default" : "secondary"}>
                          {getPerformanceRate(snapshot.mensagens_enviadas, snapshot.mensagens_entregues)}%
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}