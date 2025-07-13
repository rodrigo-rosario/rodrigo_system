import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, Users, DollarSign, AlertTriangle, MessageSquare } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useEffect } from "react";
import type { DelayRange } from "@/types/data";

interface ExtendedDelayRange extends DelayRange {
  messagesSent: number;
  messagesDelivered: number;
  messagesRead: number;
  messagesError: number;
  buttonClicks: number;
  effectivenessRate: number;
  deliveryRate: number;
  readRate: number;
}

export default function Analytics() {
  const {
    messagesSent,
    importedData,
    manualIndicators,
    getManualIndicators,
    dateFilter,
    getFilteredMessages
  } = useData();

  useEffect(() => {
    getManualIndicators();
  }, []);

  // Calcular faixas de atraso com métricas de mensagem
  const calculateDelayRanges = (): ExtendedDelayRange[] => {
    const ranges = [{
      label: "1-7 dias",
      min: 1,
      max: 7
    }, {
      label: "8-30 dias",
      min: 8,
      max: 30
    }, {
      label: "31-60 dias",
      min: 31,
      max: 60
    }, {
      label: "61-90 dias",
      min: 61,
      max: 90
    }, {
      label: "91-120 dias",
      min: 91,
      max: 120
    }, {
      label: "120+ dias",
      min: 121,
      max: Infinity
    }];

    return ranges.map(range => {
      // Dados dos disparos processados
      const messagesInRange = getFilteredMessages().filter(msg => msg.atraso >= range.min && msg.atraso <= range.max);
      const valorTotal = messagesInRange.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
      const quantidade = messagesInRange.length;
      const ticketMedio = quantidade > 0 ? valorTotal / quantidade : 0;

      // Filtrar indicadores manuais pela faixa de atraso e filtro de data
      let filteredManualIndicators = manualIndicators.filter(indicator => 
        indicator.days_late >= range.min && indicator.days_late <= range.max
      );

      // Aplicar filtro de data se existir
      if (dateFilter.start || dateFilter.end) {
        filteredManualIndicators = filteredManualIndicators.filter(indicator => {
          const indicatorDate = new Date(indicator.date);
          const startDateOnly = dateFilter.start ? new Date(dateFilter.start.getFullYear(), dateFilter.start.getMonth(), dateFilter.start.getDate()) : null;
          const endDateOnly = dateFilter.end ? new Date(dateFilter.end.getFullYear(), dateFilter.end.getMonth(), dateFilter.end.getDate()) : null;
          
          return (!startDateOnly || indicatorDate >= startDateOnly) && (!endDateOnly || indicatorDate <= endDateOnly);
        });
      }

      // Somar métricas dos indicadores manuais
      const manualStats = filteredManualIndicators.reduce(
        (acc, indicator) => ({
          sent: acc.sent + indicator.messages_sent,
          delivered: acc.delivered + indicator.messages_delivered,
          read: acc.read + indicator.messages_read,
          error: acc.error + indicator.messages_error,
          buttonClicks: acc.buttonClicks + indicator.button_clicks.reduce((sum, click) => {
            const count = parseInt(click.split(': ')[1]) || 0;
            return sum + count;
          }, 0)
        }),
        { sent: 0, delivered: 0, read: 0, error: 0, buttonClicks: 0 }
      );

      // Combinar com dados importados (assumindo que disparos são "sent")
      const totalSent = quantidade + manualStats.sent;
      const totalDelivered = manualStats.delivered;
      const totalRead = manualStats.read;
      const totalError = manualStats.error;
      const totalButtonClicks = manualStats.buttonClicks;

      // Calcular taxas
      const deliveryRate = totalSent > 0 ? (totalDelivered / totalSent) * 100 : 0;
      const readRate = totalDelivered > 0 ? (totalRead / totalDelivered) * 100 : 0;
      const effectivenessRate = totalSent > 0 ? ((totalRead + totalButtonClicks) / totalSent) * 100 : 0;

      return {
        label: range.label,
        range: range.max === Infinity ? `${range.min}+` : `${range.min}-${range.max}`,
        quantidade,
        valorTotal,
        ticketMedio,
        messagesSent: totalSent,
        messagesDelivered: totalDelivered,
        messagesRead: totalRead,
        messagesError: totalError,
        buttonClicks: totalButtonClicks,
        deliveryRate,
        readRate,
        effectivenessRate
      };
    });
  };
  
  const delayRanges = calculateDelayRanges();

  // Estatísticas gerais combinadas
  const combinedStats = () => {
    const filteredMessages = getFilteredMessages();
    
    // Filtrar indicadores manuais pelo dateFilter se existir
    let filteredManualIndicators = manualIndicators;
    if (dateFilter.start || dateFilter.end) {
      filteredManualIndicators = manualIndicators.filter(indicator => {
        const indicatorDate = new Date(indicator.date);
        const startDateOnly = dateFilter.start ? new Date(dateFilter.start.getFullYear(), dateFilter.start.getMonth(), dateFilter.start.getDate()) : null;
        const endDateOnly = dateFilter.end ? new Date(dateFilter.end.getFullYear(), dateFilter.end.getMonth(), dateFilter.end.getDate()) : null;
        
        return (!startDateOnly || indicatorDate >= startDateOnly) && (!endDateOnly || indicatorDate <= endDateOnly);
      });
    }

    const manualTotals = filteredManualIndicators.reduce(
      (acc, indicator) => ({
        sent: acc.sent + indicator.messages_sent,
        delivered: acc.delivered + indicator.messages_delivered,
        read: acc.read + indicator.messages_read,
        error: acc.error + indicator.messages_error,
      }),
      { sent: 0, delivered: 0, read: 0, error: 0 }
    );

    const totalMensagens = filteredMessages.length + manualTotals.sent;
    const mensagensEntregues = manualTotals.delivered;
    const mensagensLidas = manualTotals.read;
    const mensagensFalha = manualTotals.error;
    
    const percentualEntregues = totalMensagens > 0 ? (mensagensEntregues / totalMensagens) * 100 : 0;
    const percentualLidas = mensagensEntregues > 0 ? (mensagensLidas / mensagensEntregues) * 100 : 0;
    const percentualFalhas = totalMensagens > 0 ? (mensagensFalha / totalMensagens) * 100 : 0;
    const valorTotalCobranca = filteredMessages.reduce((sum, msg) => sum + msg.valorAtualizado, 0);

    return {
      totalMensagens,
      mensagensEntregues,
      mensagensLidas,
      mensagensFalha,
      percentualEntregues,
      percentualLidas,
      percentualFalhas,
      valorTotalCobranca
    };
  };

  const stats = combinedStats();
  const clientesComErro = getFilteredMessages().filter(m => m.status === 'Falha');

  const statCards = [{
    title: "Total de Mensagens",
    value: stats.totalMensagens.toLocaleString(),
    description: "disparos realizados",
    icon: MessageSquare,
    color: "text-primary"
  }, {
    title: "Taxa de Entrega",
    value: `${stats.percentualEntregues.toFixed(1)}%`,
    description: "mensagens entregues",
    icon: TrendingUp,
    color: "text-success"
  }, {
    title: "Taxa de Leitura",
    value: `${stats.percentualLidas.toFixed(1)}%`,
    description: "mensagens lidas",
    icon: Users,
    color: "text-info"
  }, {
    title: "Valor Total",
    value: `R$ ${stats.valorTotalCobranca.toLocaleString()}`,
    description: "em cobrança",
    icon: DollarSign,
    color: "text-warning"
  }];

  return <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Analytics Detalhado
        </h1>
        <p className="text-muted-foreground">
          Análise completa dos dados de cobrança e performance do sistema
        </p>
      </div>

      {/* Visão Geral */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.description}
                  </p>
                </div>
                <div className={`p-3 rounded-lg bg-background/50 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>)}
      </div>

      {/* Análise por Faixa de Atraso */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Análise por Faixa de Atraso
          </CardTitle>
          <CardDescription>
            Distribuição completa de mensagens, valores e performance por período de atraso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {delayRanges.map((range, index) => {
            const percentualQuantidade = stats.totalMensagens > 0 ? range.quantidade / stats.totalMensagens * 100 : 0;
            const percentualValor = stats.valorTotalCobranca > 0 ? range.valorTotal / stats.valorTotalCobranca * 100 : 0;
            return <div key={index} className="p-6 bg-background/30 rounded-lg border border-border/50">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge variant={index < 2 ? "default" : index < 4 ? "secondary" : "destructive"} className="font-mono text-sm px-3 py-1">
                        {range.label}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {range.quantidade} clientes • {range.messagesSent} mensagens
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">R$ {range.valorTotal.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        {percentualValor.toFixed(1)}% do total
                      </p>
                    </div>
                  </div>

                  {/* Métricas de cobrança */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-background/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Quantidade</p>
                      <p className="font-semibold text-lg">{range.quantidade}</p>
                    </div>
                    <div className="text-center p-3 bg-background/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Valor Total</p>
                      <p className="font-semibold text-lg">R$ {range.valorTotal.toLocaleString()}</p>
                    </div>
                    <div className="text-center p-3 bg-background/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Ticket Médio</p>
                      <p className="font-semibold text-lg">R$ {range.ticketMedio.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Métricas de mensagens */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-3 bg-primary/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Enviadas</p>
                      <p className="font-semibold text-lg text-primary">{range.messagesSent}</p>
                    </div>
                    <div className="text-center p-3 bg-success/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Entregues</p>
                      <p className="font-semibold text-lg text-success">{range.messagesDelivered}</p>
                    </div>
                    <div className="text-center p-3 bg-info/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Lidas</p>
                      <p className="font-semibold text-lg text-info">{range.messagesRead}</p>
                    </div>
                    <div className="text-center p-3 bg-warning/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Respostas</p>
                      <p className="font-semibold text-lg text-warning">{range.buttonClicks}</p>
                    </div>
                  </div>

                  {/* Taxas de performance */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-gradient-to-r from-success/20 to-success/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Taxa de Entrega</p>
                      <p className="font-semibold text-lg text-success">{range.deliveryRate.toFixed(1)}%</p>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-r from-info/20 to-info/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Taxa de Leitura</p>
                      <p className="font-semibold text-lg text-info">{range.readRate.toFixed(1)}%</p>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-r from-warning/20 to-warning/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">% Efetividade</p>
                      <p className="font-semibold text-lg text-warning">{range.effectivenessRate.toFixed(1)}%</p>
                    </div>
                  </div>

                  {/* Barra de progresso visual */}
                  <div className="mt-4">
                    <div className="w-full bg-background rounded-full h-3">
                      <div className={`h-3 rounded-full ${index < 2 ? 'bg-primary' : index < 4 ? 'bg-warning' : 'bg-danger'}`} style={{
                    width: `${Math.max(percentualQuantidade, 2)}%`
                  }}></div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 text-center">
                      {percentualQuantidade.toFixed(1)}% do total de clientes
                    </p>
                  </div>
                </div>;
          })}
          </div>
        </CardContent>
      </Card>

      {/* Clientes com Erro */}
      {clientesComErro.length > 0 && <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-danger" />
              Clientes com Erro de Entrega
            </CardTitle>
            <CardDescription>
              Lista de clientes que apresentaram falhas no envio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {clientesComErro.slice(0, 10).map(cliente => <div key={cliente.id} className="flex items-center justify-between p-3 bg-danger-light rounded-lg border border-danger/20">
                  <div>
                    <p className="font-medium text-sm">{cliente.cliente}</p>
                    <p className="text-xs text-muted-foreground">
                      {cliente.telefone} • Contrato: {cliente.contrato}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">R$ {cliente.valorAtualizado.toLocaleString()}</p>
                    <Badge variant="destructive" className="text-xs">
                      Falha
                    </Badge>
                  </div>
                </div>)}
              {clientesComErro.length > 10 && <p className="text-center text-sm text-muted-foreground">
                  E mais {clientesComErro.length - 10} clientes com erro...
                </p>}
            </div>
          </CardContent>
        </Card>}
    </div>;
}