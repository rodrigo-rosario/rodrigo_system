import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, MessageSquare, AlertTriangle, FileText, CheckCircle, Clock, Eye, BarChart3, TrendingUp, Send, Filter, MousePointer, Info, LogIn } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, LineChart, Line, Legend } from "recharts";
import DateFilterButton from "@/components/DateFilterButton";
import GestaoAcoesUpdateDateTime from "@/components/GestaoAcoesUpdateDateTime";
import ClientListModal from "@/components/ClientListModal";
import ChartTableToggle from "@/components/ChartTableToggle";
import NavigationButtons from "@/components/NavigationButtons";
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
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClients, setSelectedClients] = useState<MessageSent[]>([]);
  const [modalTitle, setModalTitle] = useState('');
  const [modalStatusType, setModalStatusType] = useState<'entregues' | 'enviadas' | 'falhas'>('entregues');
  const [buttonClicksModalOpen, setButtonClicksModalOpen] = useState(false);
  const [funnelModalOpen, setFunnelModalOpen] = useState(false);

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
  
  // Detectar se estamos na gestão de ações e usar dados diferentes
  const isActionPlanningDashboard = window.location.pathname === '/action-planning';

  // Carregar indicadores manuais APENAS se não estivermos no contexto de Action Planning
  useEffect(() => {
    // Só carregar se estivermos no dashboard principal (não no de gestão de ações)
    if (window.location.pathname === '/dashboard' || window.location.pathname === '/') {
      getManualIndicators();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

  // Calcular clientes únicos e ticket médio
  const uniqueClients = new Set(filteredMessages.map(m => m.cpfCnpjDisparo)).size;
  const totalValue = filteredMessages.reduce((sum, msg) => sum + (msg.valorAtualizado || 0), 0);
  const avgTicket = uniqueClients > 0 ? totalValue / uniqueClients : 0;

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
  // Se estivermos no dashboard de gestão de ações, usar dados vazios
  const filteredManualIndicators = isActionPlanningDashboard ? [] : manualIndicators.map(indicator => ({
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
  // Se estivermos no dashboard de gestão de ações, usar dados vazios para não mostrar dados de maiores valores
  const filteredManualByDate = isActionPlanningDashboard ? [] : manualIndicators.filter(indicator => {
    if (!dateFilter.start && !dateFilter.end) return true;
    
    const indicatorDate = new Date(indicator.date);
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
  
  // Cards de dados da base (dados importados) - calcular baseado na disponibilidade de datas
  const baseDataCards = (() => {
    if (!startDate || !endDate) {
      return [{
        title: "Clientes",
        value: uniqueClients.toLocaleString(),
        description: "Clientes únicos",
        icon: Users,
        color: "text-primary"
      }, {
        title: "Valor",
        value: `R$ ${totalValue.toLocaleString('pt-BR', {
          minimumFractionDigits: 2
        })}`,
        description: "Valor total",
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
        title: "Clientes Recentes",
        value: currentPeriodClients.toLocaleString(),
        description: `Sem dados de comparação`,
        icon: CheckCircle,
        color: "text-muted-foreground"
      }];
    }

    // Calcular com as datas válidas - garantir que não são null
    if (!startDate || !endDate) {
      // Fallback - esse código nunca deveria executar aqui devido ao check acima
      throw new Error("Datas não deveriam ser null neste ponto");
    }
    
    const periodDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - periodDays);
    const previousEndDate = new Date(startDate);
    const previousPeriodMessages = messagesSent.filter(msg => {
      const msgDate = new Date(msg.dataEnvio);
      return msgDate >= previousStartDate && msgDate < previousEndDate;
    }).filter(msg => {
      const atraso = msg.atraso || 0;
      if (walletFilter === 'cayena') {
        return atraso >= 1 && atraso <= 7;
      } else if (walletFilter === 'versuo') {
        return atraso >= 8 && atraso <= 99999;
      }
      return true;
    });
    const previousPeriodClients = new Set(previousPeriodMessages.map(m => m.cpfCnpjDisparo)).size;

    // Calcular variação percentual
    const clientsVariation = previousPeriodClients > 0 ? (currentPeriodClients - previousPeriodClients) / previousPeriodClients * 100 : 0;

    return [{
      title: "Clientes",
      value: uniqueClients.toLocaleString(),
      description: "Clientes únicos",
      icon: Users,
      color: "text-primary"
    }, {
      title: "Valor",
      value: `R$ ${totalValue.toLocaleString('pt-BR', {
        minimumFractionDigits: 2
      })}`,
      description: "Valor total",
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
      title: "Clientes Recentes",
      value: currentPeriodClients.toLocaleString(),
      description: `${clientsVariation >= 0 ? '+' : ''}${clientsVariation.toFixed(1)}% vs período anterior`,
      icon: CheckCircle,
      color: clientsVariation >= 0 ? "text-success" : "text-destructive"
    }];
  })();

  // Cards de desempenho baseados nos dados manuais filtrados por data
  const performanceCards = [{
    title: "Enviadas",
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_sent * filterRatio), 0).toLocaleString(),
    description: "Total de mensagens",
    icon: Send,
    color: "text-primary",
    onClick: () => {},
    clickable: false
  }, {
    title: "Entregues",
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_delivered * filterRatio), 0).toLocaleString(),
    description: "Mensagens entregues",
    icon: CheckCircle,
    color: "text-success",
    onClick: () => {},
    clickable: false
  }, {
    title: "Lidas",
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_read * filterRatio), 0).toLocaleString(),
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
    title: "Falhas",
    value: filteredManualByDate.reduce((sum, item) => sum + Math.round(item.messages_error * filterRatio), 0).toLocaleString(),
    description: "Mensagens falhadas",
    icon: AlertTriangle,
    color: "text-destructive",
    onClick: () => {},
    clickable: false,
    hasInfo: true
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

  // Dados para gráfico de linhas - performance ao longo do tempo (filtrados por data)
  const lineChartData = filteredManualByDate.map(item => ({
    date: new Date(item.date).toLocaleDateString('pt-BR'),
    'Mensagens Enviadas': Math.round(item.messages_sent * filterRatio),
    'Mensagens Entregues': Math.round(item.messages_delivered * filterRatio),
    'Mensagens Lidas': Math.round(item.messages_read * filterRatio),
    'Respostas': Math.round(totalButtonClicksFiltered / Math.max(filteredManualByDate.length, 1)) // Distribuir cliques por dia
  }));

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
        <div className="flex justify-between items-center">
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
            {baseDataCards.map((card, index) => <div key={index} className="p-6 rounded-lg border bg-background/50">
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Análise de Faixa de Atraso
                </CardTitle>
                <CardDescription>
                  Quantidade e valor por faixa de dias
                </CardDescription>
              </div>
              <div className="inline-flex rounded-lg border p-0.5 bg-background">
                <Button variant={agingChartView === 'chart' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setAgingChartView('chart')}>
                  Gráfico
                </Button>
                <Button variant={agingChartView === 'table' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setAgingChartView('table')}>
                  Tabela
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ChartTableToggle title="" viewMode={agingChartView} chartComponent={<ResponsiveContainer width="100%" height={350}>
                  <BarChart data={agingData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="range" />
                    <YAxis yAxisId="left" orientation="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <RechartsTooltip formatter={(value, name) => {
                if (name === 'Quantidade') {
                  return [value.toLocaleString(), 'Quantidade'];
                } else {
                  return [`R$ ${Number(value).toLocaleString('pt-BR', {
                    minimumFractionDigits: 2
                  })}`, 'Valor'];
                }
              }} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="count" fill="#10344e" name="Quantidade" />
                    <Bar yAxisId="right" dataKey="value" fill="#4d7c9e" name="Valor" />
                  </BarChart>
                </ResponsiveContainer>} tableData={agingData} tableColumns={[{
            key: 'range',
            label: 'Faixa de Dias'
          }, {
            key: 'count',
            label: 'Quantidade',
            formatter: value => value.toLocaleString()
          }, {
            key: 'value',
            label: 'Valor Total',
            formatter: value => `R$ ${Number(value).toLocaleString('pt-BR', {
              minimumFractionDigits: 2
            })}`
          }]} />
          </CardContent>
        </Card>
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

      <ClientListModal isOpen={modalOpen} onClose={() => setModalOpen(false)} clients={selectedClients} title={modalTitle} statusType={modalStatusType} />
    </div>;
}