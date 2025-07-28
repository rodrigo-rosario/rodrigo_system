import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, MessageSquare, AlertTriangle, FileText, CheckCircle, Clock, Eye, BarChart3, TrendingUp, Send, Filter, MousePointer, Info, LogIn, Target } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, LineChart, Line, Legend } from "recharts";
import DateFilterButton from "@/components/DateFilterButton";
import GestaoAcoesUpdateDateTime from "@/components/GestaoAcoesUpdateDateTime";
import ClientListModal from "@/components/ClientListModal";
import ChartTableToggle from "@/components/ChartTableToggle";

import DelayAnalysisChart from "@/components/DelayAnalysisChart";
import AlertaRolagemModal from "@/components/AlertaRolagemModal";
import { useState, useEffect } from "react";
import type { MessageSent } from "@/types/data";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }
  const [walletFilter, setWalletFilter] = useState<'all' | 'cayena' | 'versuo'>('all');
  const [viewMode, setViewMode] = useState<"completa" | "unificada">("unificada");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClients, setSelectedClients] = useState<MessageSent[]>([]);
  const [modalTitle, setModalTitle] = useState('');
  const [modalStatusType, setModalStatusType] = useState<'entregues' | 'enviadas' | 'falhas'>('entregues');
  const [buttonClicksModalOpen, setButtonClicksModalOpen] = useState(false);
  const [funnelModalOpen, setFunnelModalOpen] = useState(false);
  const [alertaRolagemModalOpen, setAlertaRolagemModalOpen] = useState(false);

  // Estados para controlar visualização dos gráficos
  const [pieChartView, setPieChartView] = useState<'chart' | 'table'>('chart');
  const [agingChartView, setAgingChartView] = useState<'chart' | 'table'>('chart');
  const [lineChartView, setLineChartView] = useState<'chart' | 'table'>('chart');
  const [dispatchChartView, setDispatchChartView] = useState<'chart' | 'table'>('chart');
  const {
    importedData,
    messagesSent,
    getFilteredMessages,
    setDateFilter,
    dateFilter,
    getCombinedStats,
    getManualIndicators,
    manualIndicators
  } = useData();

  // Os indicadores manuais já são carregados automaticamente pelo DataProvider
  // Não é necessário chamar getManualIndicators() aqui

  // Filtrar mensagens primeiro por data, depois por carteira
  const dateFilteredMessages = getFilteredMessages();
  const filteredMessages = dateFilteredMessages.filter(msg => {
    const atraso = msg.atraso || 0;
    if (walletFilter === 'cayena') {
      return atraso >= 1 && atraso <= 7;
    } else if (walletFilter === 'versuo') {
      return atraso >= 8 && atraso <= 99999;
    }
    return true; // 'all' - sem filtro de carteira
  });

  // Usar estatísticas combinadas (dados importados + indicadores manuais)
  const combinedStats = getCombinedStats();
  const totalMessages = filteredMessages.length;

  // Calcular clientes únicos e ticket médio baseado no modo de visualização
  const uniqueClients = new Set(filteredMessages.map(m => m.cpfCnpjDisparo)).size;
   const totalValue = filteredMessages.reduce((sum, msg) => sum + (msg.valorAtualizado || 0), 0);
  
  // Calcular valores baseados no modo de visualização
  const displayClients = viewMode === "unificada" ? uniqueClients : totalMessages;
  
  // Calcular valor total baseado no modo de visualização
  const displayValue = viewMode === "unificada" 
    ? Array.from(new Set(filteredMessages.map(m => m.cpfCnpjDisparo))).reduce((sum, cpfCnpj) => {
        // Para cada cliente único, somar todos os seus valores
        const clientMessages = filteredMessages.filter(m => m.cpfCnpjDisparo === cpfCnpj);
         return sum + clientMessages.reduce((clientSum, msg) => clientSum + (msg.valorAtualizado || 0), 0);
      }, 0)
    : totalValue;
  
  const avgTicket = displayClients > 0 ? displayValue / displayClients : 0;

  // Top 10 Maiores Clientes - ordenar por valor e desempate por dias
  const topClients = Array.from(new Set(filteredMessages.map(m => m.cpfCnpjDisparo))).map(cpfCnpj => {
    const clientMessages = filteredMessages.filter(m => m.cpfCnpjDisparo === cpfCnpj);
     const totalClientValue = clientMessages.reduce((sum, msg) => sum + (msg.valorAtualizado || 0), 0);
    const minDaysLate = Math.min(...clientMessages.map(m => m.atraso || 0));
    const clientName = clientMessages[0]?.cliente || 'N/A';
    return {
      cpfCnpj,
      cliente: clientName,
      diasAtraso: minDaysLate,
      valorRiscoTotal: totalClientValue
    };
  }).sort((a, b) => {
    // Primeiro por valor (maior primeiro)
    if (b.valorRiscoTotal !== a.valorRiscoTotal) {
      return b.valorRiscoTotal - a.valorRiscoTotal;
    }
    // Desempate por dias (menor primeiro - mais recente)
    return a.diasAtraso - b.diasAtraso;
  }).slice(0, 10);

  // Calcular proporção de filtro baseada nos dados importados
  const totalImportedMessages = dateFilteredMessages.length;
  const filteredImportedMessages = filteredMessages.length;
  const filterRatio = totalImportedMessages > 0 ? filteredImportedMessages / totalImportedMessages : 1;

  // Aplicar proporção de filtro aos indicadores manuais
  const filteredManualIndicators = manualIndicators.map(indicator => ({
    ...indicator,
    messages_sent: Math.round(indicator.messages_sent * filterRatio),
    messages_delivered: Math.round(indicator.messages_delivered * filterRatio),
    messages_read: Math.round(indicator.messages_read * filterRatio),
    messages_error: Math.round(indicator.messages_error * filterRatio),
    button_clicks: indicator.button_clicks.map(click => {
      const [buttonName, countStr] = click.split(': ');
      const count = parseInt(countStr) || 0;
      const filteredCount = Math.round(count * filterRatio);
      return `${buttonName}: ${filteredCount}`;
    })
  }));

  // Calcular total de cliques dos dados manuais filtrados
  const totalButtonClicks = filteredManualIndicators.reduce((total, indicator) => {
    return total + indicator.button_clicks.reduce((clickSum, click) => {
      const clickCount = parseInt(click.split(': ')[1]) || 0;
      return clickSum + clickCount;
    }, 0);
  }, 0);

  // Calcular cliques por tipo de botão (filtrados)
  const buttonClicksByType = filteredManualIndicators.reduce((acc, indicator) => {
    indicator.button_clicks.forEach(click => {
      const [buttonName, countStr] = click.split(': ');
      const count = parseInt(countStr) || 0;
      acc[buttonName] = (acc[buttonName] || 0) + count;
    });
    return acc;
  }, {} as Record<string, number>);

  // Calcular clientes que entraram na base recentemente
  const currentPeriodClients = new Set(filteredMessages.map(m => m.cpfCnpjDisparo)).size;

  // Filtrar indicadores manuais por data antes de usar nos gráficos
  const filteredManualByDate = manualIndicators.filter(indicator => {
    if (!dateFilter.start && !dateFilter.end) return true;
    
    // Converter a data do indicador para Date (já está no formato YYYY-MM-DD)
    const indicatorDate = new Date(indicator.date + 'T00:00:00');
    
    // Normalizar as datas para comparação (início do dia)
    const startDateOnly = dateFilter.start ? new Date(dateFilter.start.getFullYear(), dateFilter.start.getMonth(), dateFilter.start.getDate()) : null;
    const endDateOnly = dateFilter.end ? new Date(dateFilter.end.getFullYear(), dateFilter.end.getMonth(), dateFilter.end.getDate()) : null;
    
    return (!startDateOnly || indicatorDate >= startDateOnly) && (!endDateOnly || indicatorDate <= endDateOnly);
  });

  // Calcular total de cliques dos dados manuais filtrados por data
  const totalButtonClicksFiltered = filteredManualByDate.reduce((total, indicator) => {
    return total + indicator.button_clicks.reduce((clickSum, click) => {
      const clickCount = parseInt(click.split(': ')[1]) || 0;
      return clickSum + Math.round(clickCount * filterRatio);
    }, 0);
  }, 0);

  // Para calcular variação, precisamos dos dados do período anterior
  // Assumindo que queremos comparar com o mesmo período de dias anteriores
  const startDate = dateFilter.start;
  const endDate = dateFilter.end;
  
  // Calcular dados para Alerta Rolagem (exatamente 7 dias de atraso)
  const alertaRolagemData = (() => {
    const clientesMap = new Map<string, { cliente: string; valor: number }>();
    
    filteredMessages.forEach(msg => {
      if (msg.atraso === 7) {
        const key = msg.cpfCnpjDisparo;
        if (!clientesMap.has(key)) {
          clientesMap.set(key, {
            cliente: msg.cliente,
            valor: msg.valorAtualizado || 0
          });
        } else {
          clientesMap.get(key)!.valor += (msg.valorAtualizado || 0);
        }
      }
    });
    
    const totalClientes = clientesMap.size;
    const valorTotal = Array.from(clientesMap.values()).reduce((sum, client) => sum + client.valor, 0);
    
    return { totalClientes, valorTotal };
  })();

  // Cards de dados da base (dados importados)
  const baseDataCards: Array<{
    title: string;
    value: string;
    description: string;
    icon: any;
    color: string;
    clickable?: boolean;
    onClick?: () => void;
  }> = [{
    title: viewMode === "unificada" ? "Clientes" : "Registros",
    value: displayClients.toLocaleString(),
    description: viewMode === "unificada" ? "Clientes únicos" : "Total de registros",
    icon: Users,
    color: "text-primary"
  }, {
    title: "Valor",
    value: `R$ ${displayValue.toLocaleString('pt-BR', {
      minimumFractionDigits: 2
    })}`,
    description: viewMode === "unificada" ? "Valor por clientes únicos" : "Valor total de registros",
    icon: FileText,
    color: "text-success"
  }, {
    title: "Ticket Médio",
    value: `R$ ${avgTicket.toLocaleString('pt-BR', {
      minimumFractionDigits: 2
    })}`,
    description: "Valor por cliente",
    icon: TrendingUp,
    color: "text-info"
  }, {
    title: "Alerta Rolagem",
    value: alertaRolagemData.totalClientes.toLocaleString(),
    description: `R$ ${alertaRolagemData.valorTotal.toLocaleString('pt-BR', { 
      minimumFractionDigits: 2 
    })}`,
    icon: AlertTriangle,
    color: "text-warning",
    clickable: true,
    onClick: () => setAlertaRolagemModalOpen(true)
  }];

  // Calcular totais de mensagens para efetividade
  // Se há filtro por carteira (cayena = 1-7 dias), filtrar os indicadores manuais pela faixa e não aplicar ratio
  const manualIndicatorsForCalculation = walletFilter === 'cayena' 
    ? filteredManualByDate.filter(item => item.days_late >= 1 && item.days_late <= 7)
    : walletFilter === 'versuo'
    ? filteredManualByDate.filter(item => item.days_late >= 8)
    : filteredManualByDate;
  
  const useRatio = walletFilter === 'all';
  const ratio = useRatio ? filterRatio : 1;
  
  const totalSentDispatches = manualIndicatorsForCalculation.reduce((sum, item) => sum + Math.round(((item as any).messages_sent_dispatches || 0) * ratio), 0);
  const totalSentMeta = manualIndicatorsForCalculation.reduce((sum, item) => sum + Math.round(item.messages_sent * ratio), 0);
  const totalDelivered = manualIndicatorsForCalculation.reduce((sum, item) => sum + Math.round(item.messages_delivered * ratio), 0);
  const totalRead = manualIndicatorsForCalculation.reduce((sum, item) => sum + Math.round(item.messages_read * ratio), 0);
  const totalNotDelivered = totalSentMeta - totalDelivered;

  // Calcular efetividade de entrega
  const deliveryEffectiveness = totalSentMeta > 0 ? (totalDelivered / totalSentMeta) * 100 : 0;
  
  // Determinar cor baseada na efetividade
  const getEffectivenessColor = (percentage: number) => {
    if (percentage >= 70) return "text-success";
    if (percentage >= 40) return "text-warning";
    return "text-destructive";
  };

  // Cards de desempenho baseados nos dados manuais filtrados por data
  const performanceCards = [{
    title: "Enviadas Disparos",
    value: totalSentDispatches.toLocaleString(),
    description: "Soma de clientes de disparos",
    icon: Send,
    color: "text-primary",
    onClick: () => {},
    clickable: false
  }, {
    title: "Enviados Meta",
    value: totalSentMeta.toLocaleString(),
    description: "Soma de enviados meta",
    icon: Target,
    color: "text-blue-600",
    onClick: () => {},
    clickable: false
  }, {
    title: "Entregues",
    value: totalDelivered.toLocaleString(),
    description: "Mensagens entregues",
    icon: CheckCircle,
    color: "text-success",
    onClick: () => {},
    clickable: false
  }, {
    title: "Lidas",
    value: totalRead.toLocaleString(),
    description: "Mensagens lidas",
    icon: Eye,
    color: "text-info",
    onClick: () => {},
    clickable: false
  }, {
    title: "Cliques no botão",
    value: totalButtonClicksFiltered.toLocaleString(),
    description: "Clique para detalhes",
    icon: MousePointer,
    color: "text-warning",
    onClick: () => setButtonClicksModalOpen(true),
    clickable: true
  }, {
    title: "Não entregues",
    value: Math.max(0, totalNotDelivered).toLocaleString(),
    description: "Mensagens não entregues",
    icon: AlertTriangle,
    color: "text-destructive",
    onClick: () => {},
    clickable: false,
    hasInfo: true
  }, {
    title: "Efetividade",
    value: `${deliveryEffectiveness.toFixed(1)}%`,
    description: "Taxa de entrega",
    icon: BarChart3,
    color: getEffectivenessColor(deliveryEffectiveness),
    onClick: () => {},
    clickable: false
  }];

  // Dados para gráficos - análise de disparo por dia (filtrados por data)
  const dispatchByDay = filteredManualByDate.map(item => ({
    date: new Date(item.date).toLocaleDateString('pt-BR'),
    enviadas: Math.round(item.messages_sent * filterRatio),
    entregues: Math.round(item.messages_delivered * filterRatio),
    lidas: Math.round(item.messages_read * filterRatio),
    falhas: Math.round(item.messages_error * filterRatio)
  }));

  // Dados para gráfico de rosca - distribuição de status com cores enviadas (filtrados por data)
  const pieData = [{
    name: 'Mensagens Enviadas',
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_sent * filterRatio), 0),
    color: '#10344e'
  }, {
    name: 'Mensagens Entregues',
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_delivered * filterRatio), 0),
    color: '#4d7c9e'
  }, {
    name: 'Mensagens Lidas',
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_read * filterRatio), 0),
    color: '#2d8bba'
  }, {
    name: 'Mensagens com Falha',
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_error * filterRatio), 0),
    color: '#506e9a'
  }];

  // Dados para gráfico de barras - análise de aging por faixas
  const agingData = [{
    range: '1-7',
    count: 0,
    value: 0
  }, {
    range: '8-30',
    count: 0,
    value: 0
  }, {
    range: '31-60',
    count: 0,
    value: 0
  }, {
    range: '61-120',
    count: 0,
    value: 0
  }, {
    range: '121-999',
    count: 0,
    value: 0
  }];

  // Calcular dados de aging baseado nos dados importados
  filteredMessages.forEach(msg => {
    const atraso = msg.atraso || 0;
     const valor = msg.valorAtualizado || 0;
    if (atraso >= 1 && atraso <= 7) {
      agingData[0].count++;
      agingData[0].value += valor;
    } else if (atraso >= 8 && atraso <= 30) {
      agingData[1].count++;
      agingData[1].value += valor;
    } else if (atraso >= 31 && atraso <= 60) {
      agingData[2].count++;
      agingData[2].value += valor;
    } else if (atraso >= 61 && atraso <= 120) {
      agingData[3].count++;
      agingData[3].value += valor;
    } else if (atraso >= 121 && atraso <= 999) {
      agingData[4].count++;
      agingData[4].value += valor;
    }
  });

  // Dados para gráfico de linhas - performance ao longo do tempo (agrupados por data e somados)
  const lineChartDataGrouped = filteredManualByDate.reduce((acc, item) => {
    // Criar a data corretamente no fuso horário de São Paulo
    const itemDate = new Date(item.date + 'T12:00:00.000-03:00');
    const dateStr = itemDate.toLocaleDateString('pt-BR', { 
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric'
    });
    
    if (!acc[dateStr]) {
      acc[dateStr] = {
        date: dateStr,
        'Mensagens Enviadas': 0,
        'Mensagens Entregues': 0,
        'Mensagens Lidas': 0,
        'Respostas': 0
      };
    }
    
    acc[dateStr]['Mensagens Enviadas'] += Math.round(item.messages_sent * ratio);
    acc[dateStr]['Mensagens Entregues'] += Math.round(item.messages_delivered * ratio);
    acc[dateStr]['Mensagens Lidas'] += Math.round(item.messages_read * ratio);
    acc[dateStr]['Respostas'] += item.button_clicks.reduce((clickSum, click) => {
      const clickCount = parseInt(click.split(': ')[1]) || 0;
      return clickSum + Math.round(clickCount * ratio);
    }, 0);
    
    return acc;
  }, {} as Record<string, any>);
  
  const lineChartData = Object.values(lineChartDataGrouped);

  // Dados para o funil (filtrados por data)
  const funnelData = [{
    name: "Disparos",
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_sent * filterRatio), 0),
    color: "#10344e"
  }, {
    name: "Entregues",
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_delivered * filterRatio), 0),
    color: "#4d7c9e"
  }, {
    name: "Lidas",
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_read * filterRatio), 0),
    color: "#2d8bba"
  }, {
    name: "Cliques",
    value: totalButtonClicksFiltered,
    color: "#506e9a"
  }];
  return <div className="space-y-6">
      {/* Header com data atualizada */}
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Dashboard Analítico
            </h1>
            <p className="text-muted-foreground">
              Visões analíticas completas do sistema de cobrança
            </p>
          </div>
          
          {/* Data de atualização no canto superior direito */}
          <div className="flex flex-col items-end gap-2">
            <GestaoAcoesUpdateDateTime />
          </div>
        </div>
        
        {/* Filtros Globais */}
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <DateFilterButton onDateRangeChange={(start, end) => setDateFilter({
            start,
            end
          })} className="flex-wrap" />
            
            <Select value={walletFilter} onValueChange={(value: 'all' | 'cayena' | 'versuo') => setWalletFilter(value)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtro de Carteira" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Carteiras</SelectItem>
                <SelectItem value="cayena">Cayena (1-7 dias)</SelectItem>
                <SelectItem value="versuo">Versuo (8+ dias)</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={viewMode} onValueChange={(value: "completa" | "unificada") => setViewMode(value)}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Modo de Visualização" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unificada">Unificada (Clientes únicos)</SelectItem>
                <SelectItem value="completa">Completa (Todos os registros)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Botão Limpar Filtros */}
          <Button 
            variant="outline" 
            onClick={() => {
              setDateFilter({ start: null, end: null });
              setWalletFilter('all');
              setViewMode('unificada');
            }}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Limpar Filtros
          </Button>
        </div>
      </div>

      {/* Cards de Dados da Base */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Dados da Base
          </CardTitle>
          <CardDescription>
            Informações dos dados importados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {baseDataCards.map((card, index) => <div 
                key={index} 
                className={`p-6 rounded-lg border bg-background/50 transition-all duration-200 ${
                  card.clickable ? "cursor-pointer hover:bg-muted/50 hover:shadow-sm" : ""
                }`}
                onClick={card.clickable ? card.onClick : undefined}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <card.icon className={`h-4 w-4 ${card.color}`} />
                  <span className="font-medium text-sm text-foreground">{card.title}</span>
                </div>
                <p className={`text-2xl font-bold mb-1 ${card.color}`}>{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </div>)}
          </div>
        </CardContent>
      </Card>

      {/* Cards de Desempenho com botão de funil */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Desempenho
              </CardTitle>
              <CardDescription>
                Dados alimentados via formulário manual
              </CardDescription>
            </div>
            <Button variant="outline" size="default" onClick={() => setFunnelModalOpen(true)} className="flex items-center gap-2 px-4 py-2">
              <Filter className="h-4 w-4" />
              Visualizar Funil
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <TooltipProvider>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
              {performanceCards.map((card, index) => <div key={index} className={`p-6 rounded-lg border bg-background/50 transition-all duration-200 ${card.clickable ? "cursor-pointer hover:bg-muted/50 hover:shadow-sm" : ""}`} onClick={card.clickable ? card.onClick : undefined}>
                  <div className="flex items-center gap-2 mb-2 w-full">
                    <card.icon className={`h-4 w-4 ${card.color}`} />
                    <span className="font-medium text-sm text-foreground">{card.title}</span>
                    {card.hasInfo && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3 w-3 text-muted-foreground ml-auto cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <div className="text-sm">
                            <p className="font-medium mb-2">Motivos pela não entrega:</p>
                            <ul className="space-y-1 text-xs">
                              <li>• Destinatários que não aceitaram os Termos de Serviço e a Política de Privacidade da Meta.</li>
                              <li>• Destinatários utilizando versões desatualizadas do WhatsApp.</li>
                              <li>• Mensagens bloqueadas para manter a integridade do engajamento no ecossistema.</li>
                            </ul>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                  <p className={`text-2xl font-bold mb-1 ${card.color}`}>{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.description}</p>
                </div>)}
            </div>
          </TooltipProvider>
        </CardContent>
      </Card>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribuição de Mensagens */}
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Distribuição de Mensagens
                </CardTitle>
                <CardDescription>
                  Status das mensagens por categoria
                </CardDescription>
              </div>
              <div className="inline-flex rounded-lg border p-0.5 bg-background">
                <Button variant={pieChartView === 'chart' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setPieChartView('chart')}>
                  Gráfico
                </Button>
                <Button variant={pieChartView === 'table' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setPieChartView('table')}>
                  Tabela
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ChartTableToggle title="" viewMode={pieChartView} chartComponent={<ResponsiveContainer width="100%" height={450}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={80} outerRadius={150} fill="#8884d8" dataKey="value">
                      {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <RechartsTooltip formatter={value => [value.toLocaleString(), 'Mensagens']} />
                    <Legend verticalAlign="bottom" height={36} formatter={(value, entry) => `${value}: ${(entry.payload.value / pieData.reduce((a, b) => a + b.value, 0) * 100).toFixed(0)}%`} />
                  </PieChart>
                </ResponsiveContainer>} tableData={pieData} tableColumns={[{
            key: 'name',
            label: 'Categoria'
          }, {
            key: 'value',
            label: 'Quantidade',
            formatter: value => value.toLocaleString()
          }, {
            key: 'value',
            label: 'Percentual',
            formatter: value => `${(value / pieData.reduce((a, b) => a + b.value, 0) * 100).toFixed(1)}%`
          }]} />
          </CardContent>
        </Card>

        {/* Análise de Faixa de Atraso */}
        <DelayAnalysisChart 
          data={agingData} 
          viewMode={agingChartView} 
          onViewModeChange={setAgingChartView} 
        />
      </div>

      {/* Performance ao Longo do Tempo */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Performance ao Longo do Tempo
              </CardTitle>
              <CardDescription>
                Evolução das métricas de mensagens por data
              </CardDescription>
            </div>
            <div className="inline-flex rounded-lg border p-0.5 bg-background">
              <Button variant={lineChartView === 'chart' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setLineChartView('chart')}>
                Gráfico
              </Button>
              <Button variant={lineChartView === 'table' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setLineChartView('table')}>
                Tabela
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ChartTableToggle title="" viewMode={lineChartView} chartComponent={<ResponsiveContainer width="100%" height={400}>
                <LineChart data={lineChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line type="basis" dataKey="Mensagens Enviadas" stroke="#10344e" strokeWidth={3} />
                  <Line type="basis" dataKey="Mensagens Entregues" stroke="#4d7c9e" strokeWidth={3} />
                  <Line type="basis" dataKey="Mensagens Lidas" stroke="#2d8bba" strokeWidth={3} />
                  <Line type="basis" dataKey="Respostas" stroke="#506e9a" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>} tableData={lineChartData} tableColumns={[{
          key: 'date',
          label: 'Data'
        }, {
          key: 'Mensagens Enviadas',
          label: 'Enviadas',
          formatter: value => value.toLocaleString()
        }, {
          key: 'Mensagens Entregues',
          label: 'Entregues',
          formatter: value => value.toLocaleString()
        }, {
          key: 'Mensagens Lidas',
          label: 'Lidas',
          formatter: value => value.toLocaleString()
        }, {
          key: 'Respostas',
          label: 'Respostas',
          formatter: value => value.toLocaleString()
        }]} />
        </CardContent>
      </Card>

      {/* Análise de Disparo por Dia */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        
        
      </Card>

      {/* Top 10 Maiores Clientes */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Top 10 Maiores Clientes
          </CardTitle>
          <CardDescription>
            Ordenados por maior valor e menor dias em atraso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pos.</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>CPF/CNPJ</TableHead>
                <TableHead>Dias em Atraso</TableHead>
                <TableHead className="text-right">Valor Risco Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topClients.map((client, index) => <TableRow key={client.cpfCnpj}>
                  <TableCell className="font-medium">{index + 1}º</TableCell>
                  <TableCell>{client.cliente}</TableCell>
                  <TableCell className="font-mono text-sm">{client.cpfCnpj}</TableCell>
                  <TableCell>
                    <Badge variant={client.diasAtraso <= 7 ? "default" : client.diasAtraso <= 30 ? "secondary" : "destructive"}>
                      {client.diasAtraso} dias
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    R$ {client.valorRiscoTotal.toLocaleString('pt-BR', {
                  minimumFractionDigits: 2
                })}
                  </TableCell>
                </TableRow>)}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal de Cliques nos Botões */}
      <Dialog open={buttonClicksModalOpen} onOpenChange={setButtonClicksModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalhamento dos Cliques nos Botões</DialogTitle>
            <DialogDescription>
              Tipos de cliques registrados nos dados manuais
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(buttonClicksByType).length > 0 ? Object.entries(buttonClicksByType).map(([buttonName, count]) => <Card key={buttonName}>
                    <CardContent className="p-4">
                      <h4 className="font-medium mb-2">{buttonName}</h4>
                      <p className="text-2xl font-bold text-primary">{count}</p>
                      <p className="text-sm text-muted-foreground">cliques registrados</p>
                    </CardContent>
                  </Card>) : <div className="col-span-2 text-center py-8">
                  <p className="text-muted-foreground">Nenhum clique registrado ainda</p>
                  <p className="text-sm text-muted-foreground">Adicione dados manuais para ver os detalhes dos cliques</p>
                </div>}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal do Funil */}
      <Dialog open={funnelModalOpen} onOpenChange={setFunnelModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Visualização em Funil</DialogTitle>
            <DialogDescription>
              Dados encadeados do processo de mensageria
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {funnelData.map((item, index) => <div key={item.name} className="flex items-center space-x-4">
                <div className="w-20 text-sm font-medium">{item.name}:</div>
                <div className="flex-1">
                  <div className="h-8 rounded-lg flex items-center px-4 text-white font-bold" style={{
                backgroundColor: item.color,
                width: `${item.value / funnelData[0].value * 100}%`,
                minWidth: '120px'
              }}>
                    {item.value.toLocaleString()}
                  </div>
                </div>
                <div className="w-16 text-right text-sm text-muted-foreground">
                  {(item.value / funnelData[0].value * 100).toFixed(1)}%
                </div>
              </div>)}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Alerta Rolagem */}
      <AlertaRolagemModal 
        isOpen={alertaRolagemModalOpen} 
        onClose={() => setAlertaRolagemModalOpen(false)} 
        data={filteredMessages} 
        importedData={importedData}
      />

      <ClientListModal isOpen={modalOpen} onClose={() => setModalOpen(false)} clients={selectedClients} title={modalTitle} statusType={modalStatusType} />
    </div>;
}