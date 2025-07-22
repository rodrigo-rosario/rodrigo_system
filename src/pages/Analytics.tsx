import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BarChart3, TrendingUp, Users, DollarSign, AlertTriangle, MessageSquare, Check, CheckCheck, Reply, CalendarIcon, Filter, X } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useMaioresValores } from "@/contexts/MaioresValoresContext";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { cn, formatCurrencyBR, formatNumberBR, formatPercentageBR } from "@/lib/utils";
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
    setDateFilter,
    getFilteredMessages
  } = useData();

  const { data: maioresValoresData, getStats } = useMaioresValores();

  const [startDate, setStartDate] = useState<Date | undefined>(dateFilter.start || undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(dateFilter.end || undefined);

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

  const handleQuickFilter = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    
    setStartDate(start);
    setEndDate(end);
    setDateFilter({ start, end });
  };

  const handleCustomFilter = () => {
    setDateFilter({ 
      start: startDate || null, 
      end: endDate || null 
    });
  };

  const clearFilter = () => {
    setStartDate(undefined);
    setEndDate(undefined);
    setDateFilter({ start: null, end: null });
  };

  const stats = combinedStats();
  const clientesComErro = getFilteredMessages().filter(m => m.status === 'Falha');
  
  // Obter estatísticas dos maiores valores
  const maioresValoresStats = getStats();

  const statCards = [{
    title: "Total de Mensagens",
    value: formatNumberBR(stats.totalMensagens),
    description: "disparos realizados",
    icon: MessageSquare,
    color: "text-primary"
  }, {
    title: "Taxa de Entrega",
    value: formatPercentageBR(stats.percentualEntregues),
    description: "mensagens entregues",
    icon: TrendingUp,
    color: "text-success"
  }, {
    title: "Taxa de Leitura",
    value: formatPercentageBR(stats.percentualLidas),
    description: "mensagens lidas",
    icon: Users,
    color: "text-info"
  }, {
    title: "Valor Total",
    value: formatCurrencyBR(stats.valorTotalCobranca),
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

      {/* Filtro de Data */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtro por Período
          </CardTitle>
          <CardDescription>
            Filtre a análise por período específico
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Filtros rápidos */}
            <div className="space-y-3">
              <span className="text-sm font-medium">Períodos rápidos:</span>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleQuickFilter(0)}
                  className={cn(
                    dateFilter.start && dateFilter.end && 
                    format(dateFilter.start, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') &&
                    format(dateFilter.end, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') && 
                    "bg-primary text-primary-foreground"
                  )}
                >
                  Hoje
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleQuickFilter(7)}
                  className={cn(
                    dateFilter.start && dateFilter.end && 
                    Math.abs(new Date().getTime() - dateFilter.start.getTime()) / (1000 * 3600 * 24) <= 7 &&
                    format(dateFilter.end, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') && 
                    "bg-primary text-primary-foreground"
                  )}
                >
                  7 dias
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleQuickFilter(14)}
                >
                  14 dias
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleQuickFilter(30)}
                >
                  30 dias
                </Button>
              </div>
            </div>

            {/* Período personalizado */}
            <div className="space-y-3">
              <span className="text-sm font-medium">Período personalizado:</span>
              <div className="space-y-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "dd/MM/yyyy") : "Data inicial"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => {
                        if (date) {
                          // Garantir que a data seja preservada no timezone de São Paulo
                          const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                          setStartDate(saoPauloDate);
                        } else {
                          setStartDate(undefined);
                        }
                      }}
                      initialFocus
                      className="pointer-events-auto"
                      fromYear={1900}
                      toYear={2030}
                      captionLayout="dropdown-buttons"
                    />
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "dd/MM/yyyy") : "Data final"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={(date) => {
                        if (date) {
                          // Garantir que a data seja preservada no timezone de São Paulo
                          const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                          setEndDate(saoPauloDate);
                        } else {
                          setEndDate(undefined);
                        }
                      }}
                      initialFocus
                      className="pointer-events-auto"
                      fromYear={1900}
                      toYear={2030}
                      captionLayout="dropdown-buttons"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Ações e status */}
            <div className="space-y-3">
              <span className="text-sm font-medium">Ações:</span>
              <div className="space-y-2">
                <Button 
                  onClick={handleCustomFilter}
                  size="sm"
                  className="w-full"
                >
                  Aplicar Filtro
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={clearFilter}
                  className="w-full"
                >
                  <X className="h-4 w-4 mr-2" />
                  Limpar Filtro
                </Button>
                
                {/* Status do filtro */}
                {(dateFilter.start || dateFilter.end) && (
                  <div className="p-3 bg-accent/50 rounded-lg mt-3">
                    <div className="text-xs font-medium mb-1">Filtro ativo:</div>
                    <div className="text-xs text-muted-foreground">
                      {dateFilter.start && format(dateFilter.start, "dd/MM/yyyy")} 
                      {dateFilter.start && dateFilter.end && " até "}
                      {dateFilter.end && format(dateFilter.end, "dd/MM/yyyy")}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
            return <div key={index} className="bg-background/40 rounded-xl border border-border/60 overflow-hidden">
                  {/* Header da faixa */}
                  <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-4 border-b border-border/40">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge 
                          variant={index < 2 ? "default" : index < 4 ? "secondary" : "destructive"} 
                          className="font-mono text-sm px-3 py-1.5"
                        >
                          {range.label}
                        </Badge>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">{range.quantidade}</span> clientes • 
                          <span className="font-medium ml-1">{range.messagesSent}</span> mensagens
                        </div>
                      </div>
                       <div className="text-right">
                         <p className="font-bold text-xl">{formatCurrencyBR(range.valorTotal)}</p>
                         <p className="text-xs text-muted-foreground">
                           {formatPercentageBR(percentualValor)} do valor total
                         </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Métricas de Cobrança */}
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wide">
                        Métricas de Cobrança
                      </h4>
                      <div className="grid grid-cols-3 gap-4">
                         <div className="text-center p-4 bg-background/60 rounded-lg border border-border/40">
                           <p className="text-2xl font-bold text-primary">{formatNumberBR(range.quantidade)}</p>
                           <p className="text-xs text-muted-foreground mt-1">Quantidade</p>
                         </div>
                         <div className="text-center p-4 bg-background/60 rounded-lg border border-border/40">
                           <p className="text-2xl font-bold text-success">{formatCurrencyBR(range.valorTotal)}</p>
                           <p className="text-xs text-muted-foreground mt-1">Valor Total</p>
                         </div>
                         <div className="text-center p-4 bg-background/60 rounded-lg border border-border/40">
                           <p className="text-2xl font-bold text-warning">{formatCurrencyBR(range.ticketMedio)}</p>
                           <p className="text-xs text-muted-foreground mt-1">Ticket Médio</p>
                         </div>
                      </div>
                    </div>

                    {/* Métricas de Mensagens */}
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wide">
                        Performance de Mensagens
                      </h4>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
                          <MessageSquare className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                           <p className="text-xl font-bold text-blue-600">{formatNumberBR(range.messagesSent)}</p>
                           <p className="text-xs text-muted-foreground">Enviadas</p>
                         </div>
                         <div className="text-center p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                           <Check className="h-6 w-6 text-green-600 mx-auto mb-2" />
                           <p className="text-xl font-bold text-green-600">{formatNumberBR(range.messagesDelivered)}</p>
                           <p className="text-xs text-muted-foreground">Entregues</p>
                         </div>
                         <div className="text-center p-4 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg border border-indigo-200 dark:border-indigo-800">
                           <CheckCheck className="h-6 w-6 text-indigo-600 mx-auto mb-2" />
                           <p className="text-xl font-bold text-indigo-600">{formatNumberBR(range.messagesRead)}</p>
                           <p className="text-xs text-muted-foreground">Lidas</p>
                         </div>
                         <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/30 rounded-lg border border-orange-200 dark:border-orange-800">
                           <Reply className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                           <p className="text-xl font-bold text-orange-600">{formatNumberBR(range.buttonClicks)}</p>
                           <p className="text-xs text-muted-foreground">Respostas</p>
                        </div>
                      </div>
                    </div>

                    {/* Taxas de Performance */}
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wide">
                        Taxas de Conversão
                      </h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30 p-4 border border-green-200 dark:border-green-800">
                          <div className="relative z-10">
                             <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                               {formatPercentageBR(range.deliveryRate)}
                             </p>
                             <p className="text-xs text-green-600 dark:text-green-300 font-medium">Taxa de Entrega</p>
                           </div>
                         </div>
                         <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950/30 dark:to-indigo-900/30 p-4 border border-indigo-200 dark:border-indigo-800">
                           <div className="relative z-10">
                             <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">
                               {formatPercentageBR(range.readRate)}
                             </p>
                             <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">Taxa de Leitura</p>
                           </div>
                         </div>
                         <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/30 dark:to-orange-900/30 p-4 border border-orange-200 dark:border-orange-800">
                           <div className="relative z-10">
                             <p className="text-2xl font-bold text-orange-700 dark:text-orange-400">
                               {formatPercentageBR(range.effectivenessRate)}
                             </p>
                             <p className="text-xs text-orange-600 dark:text-orange-300 font-medium">Efetividade</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Barra de progresso */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-muted-foreground">
                          Proporção do Total
                        </span>
                         <span className="text-sm font-bold text-foreground">
                           {formatPercentageBR(percentualQuantidade)}
                         </span>
                      </div>
                      <div className="w-full bg-background rounded-full h-3 border border-border/40">
                        <div 
                          className={`h-3 rounded-full transition-all duration-300 ${
                            index < 2 ? 'bg-gradient-to-r from-primary to-primary/80' : 
                            index < 4 ? 'bg-gradient-to-r from-warning to-warning/80' : 
                            'bg-gradient-to-r from-destructive to-destructive/80'
                          }`} 
                          style={{
                            width: `${Math.max(percentualQuantidade, 2)}%`
                          }}
                        ></div>
                      </div>
                    </div>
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
                    <p className="font-semibold text-sm">{formatCurrencyBR(cliente.valorAtualizado)}</p>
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

      {/* Dados Importados - Maiores Valores */}
      {maioresValoresData.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-success" />
              Dados Importados - Maiores Valores
            </CardTitle>
            <CardDescription>
              Resumo dos dados importados no sistema de maiores valores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-background/60 rounded-lg border border-border/40">
                <p className="text-2xl font-bold text-primary">{formatNumberBR(maioresValoresStats.totalRegistros)}</p>
                <p className="text-xs text-muted-foreground mt-1">Total de Registros</p>
              </div>
              <div className="text-center p-4 bg-background/60 rounded-lg border border-border/40">
                <p className="text-2xl font-bold text-success">{formatCurrencyBR(maioresValoresStats.totalImportado)}</p>
                <p className="text-xs text-muted-foreground mt-1">Valor Total</p>
              </div>
              <div className="text-center p-4 bg-background/60 rounded-lg border border-border/40">
                <p className="text-2xl font-bold text-warning">{formatCurrencyBR(maioresValoresStats.valorMedio)}</p>
                <p className="text-xs text-muted-foreground mt-1">Valor Médio</p>
              </div>
              <div className="text-center p-4 bg-background/60 rounded-lg border border-border/40">
                <p className="text-2xl font-bold text-info">{formatNumberBR(maioresValoresStats.clientesUnicos)}</p>
                <p className="text-xs text-muted-foreground mt-1">Clientes Únicos</p>
              </div>
            </div>
            
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-background/60 rounded-lg border border-border/40">
                <h4 className="font-semibold text-sm text-muted-foreground mb-3">Distribuição por Base</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Cayena</span>
                    <Badge variant="default">{maioresValoresStats.distribucaoTipoBases.cayena}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Outros</span>
                    <Badge variant="secondary">{maioresValoresStats.distribucaoTipoBases.outros}</Badge>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-background/60 rounded-lg border border-border/40">
                <h4 className="font-semibold text-sm text-muted-foreground mb-3">Status</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Dados carregados</span>
                    <Badge variant="default" className="bg-green-100 text-green-800">Ativo</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Última atualização</span>
                    <span className="text-xs text-muted-foreground">
                      {maioresValoresData.length > 0 && new Date(maioresValoresData[0].created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>;
}