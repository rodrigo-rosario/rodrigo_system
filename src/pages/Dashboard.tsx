import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, AlertTriangle, FileText, CheckCircle, Clock, Eye, BarChart3, TrendingUp, Send, Smartphone, DollarSign } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, Legend } from "recharts";
import DateFilterButton from "@/components/DateFilterButton";
import CrossReferenceButton from "@/components/CrossReferenceButton";
import ClientListModal from "@/components/ClientListModal";
import { useState } from "react";
import type { MessageSent } from "@/types/data";
export default function Dashboard() {
  const [walletFilter, setWalletFilter] = useState<'all' | 'cayena' | 'versuo'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClients, setSelectedClients] = useState<MessageSent[]>([]);
  const [modalTitle, setModalTitle] = useState('');
  const [modalStatusType, setModalStatusType] = useState<'entregues' | 'enviadas' | 'falhas'>('entregues');
  const {
    importedData,
    messagesSent,
    getFilteredMessages,
    returnData,
    setDateFilter,
    dateFilter
  } = useData();

  // Filtrar mensagens primeiro por data, depois por carteira
  const dateFilteredMessages = getFilteredMessages();
  const filteredMessages = dateFilteredMessages.filter(msg => {
    const atraso = msg.atraso || 0;
    if (walletFilter === 'cayena') {
      return atraso >= 1 && atraso <= 7;
    } else if (walletFilter === 'versuo') {
      return atraso >= 8;
    }
    return true; // 'all' - sem filtro de carteira
  });

  // Debug para verificar dados
  console.log('=== DEBUG DASHBOARD ===');
  console.log('ImportedData:', importedData.length);
  console.log('All messagesSent:', messagesSent.length);
  console.log('Filtered messages:', filteredMessages.length);
  console.log('Return data:', returnData.length);
  console.log('Sample messagesSent dataEnvio:', messagesSent[0]?.dataEnvio);
  console.log('Sample filtered:', filteredMessages[0]);
  console.log('Date filter:', JSON.stringify({
    start: dateFilter.start,
    end: dateFilter.end
  }));

  // Calcular estatísticas mais detalhadas
  const totalMessages = filteredMessages.length;

  // Debug: verificar status únicos
  const statusCounts = filteredMessages.reduce((acc, m) => {
    const status = m.statusEntrega || m.status;
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  console.log('=== DEBUG STATUS ===');
  console.log('Status únicos encontrados:', statusCounts);
  console.log('Sample messages com statusEntrega:', filteredMessages.filter(m => m.statusEntrega).slice(0, 3).map(m => ({
    telefone: m.telefone,
    status: m.status,
    statusEntrega: m.statusEntrega
  })));
  const deliveredCount = filteredMessages.filter(m => {
    const status = m.statusEntrega || m.status;
    return status === 'Entregue';
  }).length;
  const failedCount = filteredMessages.filter(m => {
    const status = m.statusEntrega || m.status;
    return status === 'Falha';
  }).length;
  const readCount = filteredMessages.filter(m => {
    const status = m.statusEntrega || m.status;
    return status === 'Lida';
  }).length;
  const sentCount = filteredMessages.filter(m => {
    const status = m.statusEntrega || m.status;
    return status === 'Enviado' && !m.statusEntrega; // Apenas enviados que não foram atualizados
  }).length;

  // Dados para gráfico de pizza (sem lidas)
  const pieData = [{
    name: 'Entregues',
    value: deliveredCount,
    color: '#4d7c9e'
  }, {
    name: 'Enviadas',
    value: sentCount,
    color: '#10344e'
  }, {
    name: 'Falhas',
    value: failedCount,
    color: '#d97706'
  }].filter(item => item.value > 0);

  // Calcular dados por faixa de atraso
  const agingData = filteredMessages.reduce((acc, msg) => {
    const atraso = msg.atraso || 0;
    let faixa = '';
    if (atraso >= 1 && atraso <= 7) faixa = '1-7 dias';else if (atraso >= 8 && atraso <= 30) faixa = '8-30 dias';else if (atraso >= 31 && atraso <= 60) faixa = '31-60 dias';else if (atraso >= 61 && atraso <= 120) faixa = '61-120 dias';else if (atraso >= 121) faixa = '121-999+ dias';else return acc;
    if (!acc[faixa]) {
      acc[faixa] = {
        faixa,
        quantidade: 0,
        valor: 0
      };
    }
    acc[faixa].quantidade += 1;
    acc[faixa].valor += msg.valorAtualizado || 0;
    return acc;
  }, {} as Record<string, {
    faixa: string;
    quantidade: number;
    valor: number;
  }>);

  // Ordenar os dados na sequência correta
  const faixaOrder = ['1-7 dias', '8-30 dias', '31-60 dias', '61-120 dias', '121-999+ dias'];
  const agingChartData = faixaOrder.map(faixa => agingData[faixa]).filter(Boolean); // Remove faixas sem dados

  // Dados para gráfico de linha temporal
  const timelineData = filteredMessages.reduce((acc, msg) => {
    // Converter dataEnvio para data válida (se for número Excel)
    let msgDate: Date;
    if (typeof msg.dataEnvio === 'string' && /^\d+$/.test(msg.dataEnvio)) {
      // É número Excel - converter
      const excelEpoch = new Date(1900, 0, 1);
      const daysOffset = parseInt(msg.dataEnvio) - 1; // Ajuste correto para Excel
      msgDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
    } else {
      msgDate = new Date(msg.dataEnvio);
    }
    const date = msgDate.toISOString().split('T')[0];
    if (!acc[date]) {
      acc[date] = {
        date,
        disparos: 0,
        valor: 0
      };
    }
    acc[date].disparos += 1;
    acc[date].valor += msg.valorAtualizado || 0;
    return acc;
  }, {} as Record<string, {
    date: string;
    disparos: number;
    valor: number;
  }>);
  const timelineChartData = Object.values(timelineData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  console.log('=== DADOS DOS GRÁFICOS ===');
  console.log('pieData:', pieData);
  console.log('agingChartData:', agingChartData);
  console.log('timelineChartData:', timelineChartData);
  const hasReturnData = returnData.length > 0;
  const processedWithReturn = filteredMessages.filter(m => m.statusEntrega).length;
  
  // Calcular clientes únicos e valores
  const uniqueClients = new Set(filteredMessages.map(m => m.cpfCnpjDisparo)).size;
  const totalValue = filteredMessages.reduce((sum, msg) => sum + (msg.valorAtualizado || 0), 0);
  const ticketMedio = uniqueClients > 0 ? totalValue / uniqueClients : 0;
  
  const stats = [{
    title: "Clientes",
    value: uniqueClients.toLocaleString(),
    description: "CPFs/CNPJs distintos",
    icon: Users,
    color: "text-warning"
  }, {
    title: "Valor Total",
    value: `R$ ${totalValue.toLocaleString('pt-BR', {
      minimumFractionDigits: 2
    })}`,
    description: "em cobrança",
    icon: TrendingUp,
    color: "text-info"
  }, {
    title: "Ticket Médio",
    value: `R$ ${ticketMedio.toLocaleString('pt-BR', {
      minimumFractionDigits: 2
    })}`,
    description: "valor por cliente",
    icon: DollarSign,
    color: "text-primary"
  }, {
    title: "Taxa de Entrega",
    value: totalMessages > 0 ? `${(deliveredCount / totalMessages * 100).toFixed(1)}%` : "0%",
    description: `${deliveredCount} entregues`,
    icon: CheckCircle,
    color: "text-success"
  }];
  return <div className="space-y-6">
      {/* Header e Filtros */}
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
          
          {/* Filtro de Carteira */}
          <div className="flex flex-col items-end gap-2">
            <label className="text-sm font-medium text-muted-foreground">
              Filtro por Carteira
            </label>
            <Select value={walletFilter} onValueChange={(value: 'all' | 'cayena' | 'versuo') => setWalletFilter(value)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Selecione a carteira" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Carteiras</SelectItem>
                <SelectItem value="cayena">Cayena (1-7 dias)</SelectItem>
                <SelectItem value="versuo">Versuo (8+ dias)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Filtros Globais */}
        <div className="flex items-center gap-4 p-4 bg-gradient-card rounded-lg border shadow-custom-sm">
          <span className="text-sm font-medium text-muted-foreground">Período:</span>
          
          {/* Botões de Filtro Rápido */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={!dateFilter.start && !dateFilter.end ? "default" : "outline"}
              size="sm"
              onClick={() => setDateFilter({ start: null, end: null })}
              className="h-8"
            >
              Todos
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);
                setDateFilter({ start: today, end: tomorrow });
              }}
              className="h-8"
            >
              Hoje
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 7);
                setDateFilter({ start, end });
              }}
              className="h-8"
            >
              Últimos 7 dias
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 14);
                setDateFilter({ start, end });
              }}
              className="h-8"
            >
              Últimos 14 dias
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 30);
                setDateFilter({ start, end });
              }}
              className="h-8"
            >
              Últimos 30 dias
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 90);
                setDateFilter({ start, end });
              }}
              className="h-8"
            >
              Últimos 90 dias
            </Button>
          </div>
          
          {/* Período Personalizado */}
          <DateFilterButton 
            onDateRangeChange={(start, end) => setDateFilter({ start, end })} 
            className="ml-auto"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200">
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

      {/* Status Distribution - Only show if there's return data */}
      {hasReturnData && totalMessages > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Distribuição Detalhada de Status
            </CardTitle>
            <CardDescription>
              Análise baseada na base de retorno ({processedWithReturn} de {totalMessages} processados)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Disparos Realizados */}
              <Button 
                variant="outline" 
                className="p-6 h-auto flex flex-col items-start bg-primary/10 hover:bg-primary/20 border-primary/20 hover:border-primary/30 transition-all" 
                onClick={() => {
                  setSelectedClients(filteredMessages);
                  setModalTitle('Todos os Disparos Realizados');
                  setModalStatusType('entregues');
                  setModalOpen(true);
                }}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm text-primary">Disparos Realizados</span>
                </div>
                <p className="text-2xl font-bold text-primary mb-1">{totalMessages}</p>
                <p className="text-xs text-muted-foreground">
                  100% do total
                </p>
              </Button>

              {/* Enviadas */}
              <Button 
                variant="outline" 
                className="p-6 h-auto flex flex-col items-start bg-warning/10 hover:bg-warning/20 border-warning/20 hover:border-warning/30 transition-all" 
                onClick={() => {
                  const enviadas = filteredMessages.filter(m => (m.statusEntrega === 'Enviado' || m.status === 'Enviado') && (!m.statusEntrega || m.statusEntrega === 'Enviado'));
                  setSelectedClients(enviadas);
                  setModalTitle('Clientes com Mensagens Enviadas');
                  setModalStatusType('enviadas');
                  setModalOpen(true);
                }}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <Send className="h-4 w-4 text-warning" />
                  <span className="font-medium text-sm text-warning">Enviadas</span>
                </div>
                <p className="text-2xl font-bold text-warning mb-1">{sentCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? (sentCount / totalMessages * 100).toFixed(1) : 0}% do total
                </p>
              </Button>

              {/* Entregues */}
              <Button 
                variant="outline" 
                className="p-6 h-auto flex flex-col items-start bg-success/10 hover:bg-success/20 border-success/20 hover:border-success/30 transition-all" 
                onClick={() => {
                  const entregues = filteredMessages.filter(m => m.statusEntrega === 'Entregue' || m.statusEntrega === 'Entregue ao cliente' || (m.status === 'Entregue' && !m.statusEntrega));
                  setSelectedClients(entregues);
                  setModalTitle('Clientes com Mensagens Entregues');
                  setModalStatusType('entregues');
                  setModalOpen(true);
                }}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <span className="font-medium text-sm text-success">Entregues</span>
                </div>
                <p className="text-2xl font-bold text-success mb-1">{deliveredCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? (deliveredCount / totalMessages * 100).toFixed(1) : 0}% do total
                </p>
              </Button>

              {/* Falhas */}
              <Button 
                variant="outline" 
                className="p-6 h-auto flex flex-col items-start bg-destructive/10 hover:bg-destructive/20 border-destructive/20 hover:border-destructive/30 transition-all" 
                onClick={() => {
                  const falhas = filteredMessages.filter(m => m.statusEntrega === 'Falha' || (m.status === 'Falha' && !m.statusEntrega));
                  setSelectedClients(falhas);
                  setModalTitle('Clientes com Mensagens Falhadas');
                  setModalStatusType('falhas');
                  setModalOpen(true);
                }}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <span className="font-medium text-sm text-destructive">Falhas</span>
                </div>
                <p className="text-2xl font-bold text-destructive mb-1">{failedCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? (failedCount / totalMessages * 100).toFixed(1) : 0}% do total
                </p>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gráficos Analíticos */}
      {totalMessages === 0 && <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardContent className="p-8 text-center">
            <div className="flex flex-col items-center gap-4">
              <BarChart3 className="h-16 w-16 text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Nenhum dado para exibir
                </h3>
                <p className="text-muted-foreground mb-4">
                  Para visualizar os gráficos analíticos, você precisa:
                </p>
                <div className="text-sm text-left max-w-md mx-auto space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span>1. Importar dados na página "Importar Dados"</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span>2. Processar os dados clicando em "Processar Dados"</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span>3. (Opcional) Importar base de retorno para mais detalhes</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>}
      {totalMessages > 0 && <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de Pizza - Status */}
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Distribuição por Status
              </CardTitle>
              <CardDescription>
                Enviados x Entregues x Falhas ({totalMessages} total)
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-80 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={130} paddingAngle={3} dataKey="value" stroke="rgba(255,255,255,0.3)" strokeWidth={2}>
                      {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} style={{
                    filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))',
                    transition: 'all 0.3s ease'
                  }} />)}
                    </Pie>
                    <Tooltip contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
                  padding: '12px 16px',
                  backdropFilter: 'blur(10px)'
                }} formatter={(value, name) => [<span style={{
                  fontWeight: '600',
                  color: '#1f2937'
                }}>
                          {value} ({((value as number) / totalMessages * 100).toFixed(1)}%)
                        </span>, <span style={{
                  color: '#6b7280'
                }}>{name}</span>]} />
                    <Legend wrapperStyle={{
                  paddingTop: '20px',
                  fontSize: '14px',
                  fontWeight: '500'
                }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Gráfico de Barras - Aging */}
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Faixa de Atraso (Aging)
              </CardTitle>
              <CardDescription>
                Quantidade de clientes e valor por faixa de dias
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agingChartData} margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5
              }}>
                    <defs>
                      <linearGradient id="gradientQuantidade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" style={{
                      stopColor: '#2c5a7a',
                      stopOpacity: 1
                    }} />
                        <stop offset="100%" style={{
                      stopColor: '#10344e',
                      stopOpacity: 0.8
                    }} />
                      </linearGradient>
                      <linearGradient id="gradientValor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" style={{
                      stopColor: '#6da3c7',
                      stopOpacity: 1
                    }} />
                        <stop offset="100%" style={{
                      stopColor: '#4d7c9e',
                      stopOpacity: 0.8
                    }} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(107, 114, 128, 0.2)" />
                    <XAxis dataKey="faixa" tick={{
                  fontSize: 12,
                  fill: '#6b7280'
                }} axisLine={{
                  stroke: '#e5e7eb'
                }} />
                    <YAxis yAxisId="left" tick={{
                  fontSize: 12,
                  fill: '#6b7280'
                }} axisLine={{
                  stroke: '#e5e7eb'
                }} />
                    <YAxis yAxisId="right" orientation="right" tick={{
                  fontSize: 12,
                  fill: '#6b7280'
                }} axisLine={{
                  stroke: '#e5e7eb'
                }} />
                    <Tooltip contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
                  padding: '12px 16px',
                  backdropFilter: 'blur(10px)'
                }} formatter={(value, name) => [<span style={{
                  fontWeight: '600',
                  color: '#1f2937'
                }}>
                          {name === 'quantidade' ? `${value} clientes` : `R$ ${(value as number).toLocaleString('pt-BR', {
                    minimumFractionDigits: 2
                  })}`}
                        </span>, <span style={{
                  color: '#6b7280'
                }}>
                          {name === 'quantidade' ? 'Quantidade' : 'Valor Total'}
                        </span>]} />
                    <Legend wrapperStyle={{
                  paddingTop: '20px',
                  fontSize: '14px',
                  fontWeight: '500'
                }} />
                    <Bar yAxisId="left" dataKey="quantidade" fill="url(#gradientQuantidade)" name="quantidade" radius={[4, 4, 0, 0]} style={{
                  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))'
                }} />
                    <Bar yAxisId="right" dataKey="valor" fill="url(#gradientValor)" name="valor" radius={[4, 4, 0, 0]} style={{
                  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))'
                }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>}

      {/* Gráfico de Linha Temporal */}
      {timelineChartData.length > 0 && <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Evolução Temporal
            </CardTitle>
            <CardDescription>
              Disparos e valores ao longo do tempo
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineChartData} margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5
            }}>
                  <defs>
                    <linearGradient id="gradientLineDisparos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style={{
                    stopColor: '#10344e',
                    stopOpacity: 0.2
                  }} />
                      <stop offset="100%" style={{
                    stopColor: '#10344e',
                    stopOpacity: 0
                  }} />
                    </linearGradient>
                    <linearGradient id="gradientLineValor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style={{
                    stopColor: '#4d7c9e',
                    stopOpacity: 0.2
                  }} />
                      <stop offset="100%" style={{
                    stopColor: '#4d7c9e',
                    stopOpacity: 0
                  }} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(107, 114, 128, 0.2)" />
                  <XAxis dataKey="date" tickFormatter={value => new Date(value).toLocaleDateString('pt-BR')} tick={{
                fontSize: 12,
                fill: '#6b7280'
              }} axisLine={{
                stroke: '#e5e7eb'
              }} />
                  <YAxis yAxisId="left" tick={{
                fontSize: 12,
                fill: '#6b7280'
              }} axisLine={{
                stroke: '#e5e7eb'
              }} />
                  <YAxis yAxisId="right" orientation="right" tick={{
                fontSize: 12,
                fill: '#6b7280'
              }} axisLine={{
                stroke: '#e5e7eb'
              }} />
                  <Tooltip labelFormatter={value => new Date(value).toLocaleDateString('pt-BR')} contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: 'none',
                borderRadius: '12px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
                padding: '12px 16px',
                backdropFilter: 'blur(10px)'
              }} formatter={(value, name) => [<span style={{
                fontWeight: '600',
                color: '#1f2937'
              }}>
                        {name === 'disparos' ? `${value} disparos` : `R$ ${(value as number).toLocaleString('pt-BR', {
                  minimumFractionDigits: 2
                })}`}
                      </span>, <span style={{
                color: '#6b7280'
              }}>
                        {name === 'disparos' ? 'Disparos' : 'Valor Total'}
                      </span>]} />
                  <Legend wrapperStyle={{
                paddingTop: '20px',
                fontSize: '14px',
                fontWeight: '500'
              }} />
                  <Line yAxisId="left" type="monotone" dataKey="disparos" stroke="#10344e" strokeWidth={3} name="disparos" dot={{
                fill: '#10344e',
                strokeWidth: 2,
                r: 6
              }} activeDot={{
                r: 8,
                fill: '#10344e',
                stroke: '#ffffff',
                strokeWidth: 3,
                style: {
                  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
                }
              }} fill="url(#gradientLineDisparos)" />
                  <Line yAxisId="right" type="monotone" dataKey="valor" stroke="#4d7c9e" strokeWidth={3} name="valor" dot={{
                fill: '#4d7c9e',
                strokeWidth: 2,
                r: 6
              }} activeDot={{
                r: 8,
                fill: '#4d7c9e',
                stroke: '#ffffff',
                strokeWidth: 3,
                style: {
                  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
                }
              }} fill="url(#gradientLineValor)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>}

      <ClientListModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        clients={selectedClients} 
        title={modalTitle} 
        statusType={modalStatusType} 
      />

      {/* Cross Reference Button */}
      <CrossReferenceButton />
    </div>;
}