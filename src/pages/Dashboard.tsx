import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, MessageSquare, AlertTriangle, FileText, CheckCircle, Clock, Eye, BarChart3, TrendingUp, Send, Filter, MousePointer } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, Legend } from "recharts";
import DateFilterButton from "@/components/DateFilterButton";
import UpdateDateTime from "@/components/UpdateDateTime";
import ClientListModal from "@/components/ClientListModal";
import { useState, useEffect } from "react";
import type { MessageSent } from "@/types/data";
export default function Dashboard() {
  const [walletFilter, setWalletFilter] = useState<'all' | 'cayena' | 'versuo'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClients, setSelectedClients] = useState<MessageSent[]>([]);
  const [modalTitle, setModalTitle] = useState('');
  const [modalStatusType, setModalStatusType] = useState<'entregues' | 'enviadas' | 'falhas'>('entregues');
  const [buttonClicksModalOpen, setButtonClicksModalOpen] = useState(false);
  const [funnelModalOpen, setFunnelModalOpen] = useState(false);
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

  // Carregar indicadores manuais ao montar o componente
  useEffect(() => {
    getManualIndicators();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

  // Calcular total de cliques dos dados manuais
  const totalButtonClicks = manualIndicators.reduce((total, indicator) => {
    return total + indicator.button_clicks.reduce((clickSum, click) => {
      const clickCount = parseInt(click.split(': ')[1]) || 0;
      return clickSum + clickCount;
    }, 0);
  }, 0);

  // Calcular cliques por tipo de botão
  const buttonClicksByType = manualIndicators.reduce((acc, indicator) => {
    indicator.button_clicks.forEach(click => {
      const [buttonName, countStr] = click.split(': ');
      const count = parseInt(countStr) || 0;
      acc[buttonName] = (acc[buttonName] || 0) + count;
    });
    return acc;
  }, {} as Record<string, number>);

  // Calcular % de telefones válidos
  const validPhones = filteredMessages.filter(m => m.telefone && m.telefone.trim() !== '').length;
  const validPhonePercentage = totalMessages > 0 ? validPhones / totalMessages * 100 : 0;

  // Cards de dados da base (dados importados)
  const baseDataCards = [{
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
    title: "Telefones Válidos",
    value: `${validPhonePercentage.toFixed(1)}%`,
    description: "Percentual válido",
    icon: CheckCircle,
    color: "text-warning"
  }];

  // Cards de desempenho baseados apenas nos dados manuais
  const performanceCards = [{
    title: "Enviadas",
    value: manualIndicators.reduce((sum, item) => sum + item.messages_sent, 0).toLocaleString(),
    description: "Total de mensagens",
    icon: Send,
    color: "text-primary",
    onClick: () => {},
    clickable: false
  }, {
    title: "Entregues",
    value: manualIndicators.reduce((sum, item) => sum + item.messages_delivered, 0).toLocaleString(),
    description: "Mensagens entregues",
    icon: CheckCircle,
    color: "text-success",
    onClick: () => {},
    clickable: false
  }, {
    title: "Lidas",
    value: manualIndicators.reduce((sum, item) => sum + item.messages_read, 0).toLocaleString(),
    description: "Mensagens lidas",
    icon: Eye,
    color: "text-info",
    onClick: () => {},
    clickable: false
  }, {
    title: "Cliques no botão",
    value: totalButtonClicks.toLocaleString(),
    description: "Clique para detalhes",
    icon: MousePointer,
    color: "text-warning",
    onClick: () => setButtonClicksModalOpen(true),
    clickable: true
  }, {
    title: "Falhas",
    value: manualIndicators.reduce((sum, item) => sum + item.messages_error, 0).toLocaleString(),
    description: "Mensagens falhadas",
    icon: AlertTriangle,
    color: "text-destructive",
    onClick: () => {},
    clickable: false
  }];

  // Dados para gráficos - análise de disparo por dia
  const dispatchByDay = manualIndicators.map(item => ({
    date: new Date(item.date).toLocaleDateString('pt-BR'),
    enviadas: item.messages_sent,
    entregues: item.messages_delivered,
    lidas: item.messages_read,
    falhas: item.messages_error
  }));

  // Dados para gráfico de rosca - distribuição de status com cores enviadas
  const pieData = [{
    name: 'Mensagens Enviadas',
    value: manualIndicators.reduce((sum, item) => sum + item.messages_sent, 0),
    color: '#10344e'
  }, {
    name: 'Mensagens Entregues',
    value: manualIndicators.reduce((sum, item) => sum + item.messages_delivered, 0),
    color: '#4d7c9e'
  }, {
    name: 'Mensagens Lidas',
    value: manualIndicators.reduce((sum, item) => sum + item.messages_read, 0),
    color: '#2d8bba'
  }, {
    name: 'Mensagens com Falha',
    value: manualIndicators.reduce((sum, item) => sum + item.messages_error, 0),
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

  // Dados para gráfico de linhas - performance ao longo do tempo
  const lineChartData = manualIndicators.map(item => ({
    date: new Date(item.date).toLocaleDateString('pt-BR'),
    'Mensagens Enviadas': item.messages_sent,
    'Mensagens Entregues': item.messages_delivered,
    'Mensagens Lidas': item.messages_read,
    'Respostas': totalButtonClicks // Usando total de cliques como proxy para respostas
  }));

  // Dados para o funil
  const funnelData = [{
    name: "Disparos",
    value: manualIndicators.reduce((sum, item) => sum + item.messages_sent, 0),
    color: "#3b82f6"
  }, {
    name: "Entregues",
    value: manualIndicators.reduce((sum, item) => sum + item.messages_delivered, 0),
    color: "#10b981"
  }, {
    name: "Lidas",
    value: manualIndicators.reduce((sum, item) => sum + item.messages_read, 0),
    color: "#8b5cf6"
  }, {
    name: "Cliques",
    value: totalButtonClicks,
    color: "#f59e0b"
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
          
          {/* Data de atualização no canto superior */}
          <div className="flex flex-col items-end gap-2">
            <UpdateDateTime />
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
            <Button variant="outline" size="sm" onClick={() => setFunnelModalOpen(true)} className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Visualizar Funil
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {performanceCards.map((card, index) => <div key={index} className={`p-6 rounded-lg border bg-background/50 transition-all duration-200 ${card.clickable ? "cursor-pointer hover:bg-muted/50 hover:shadow-sm" : ""}`} onClick={card.clickable ? card.onClick : undefined}>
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

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribuição de Mensagens */}
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Distribuição de Mensagens
            </CardTitle>
            <CardDescription>
              Status das mensagens por categoria
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={120} fill="#8884d8" dataKey="value" label={({
                name,
                percent
              }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Análise de Faixa de Atraso */}
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Análise de Faixa de Atraso
            </CardTitle>
            <CardDescription>
              Distribuição por quantidade e valor de acordo com dias de atraso
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Gráfico de Quantidade */}
              <div>
                <h4 className="text-sm font-medium mb-4 text-center">Quantidade por Faixa</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={agingData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="range" width={60} />
                    <Tooltip formatter={(value) => [value.toLocaleString(), 'Quantidade']} />
                    <Bar dataKey="count" fill="#10344e" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Gráfico de Valor */}
              <div>
                <h4 className="text-sm font-medium mb-4 text-center">Valor por Faixa</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={agingData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="range" width={60} />
                    <Tooltip formatter={(value) => [`R$ ${Number(value).toLocaleString('pt-BR', {
                      minimumFractionDigits: 2
                    })}`, 'Valor']} />
                    <Bar dataKey="value" fill="#4d7c9e" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Resumo em Tabela */}
            <div className="mt-6">
              <h4 className="text-sm font-medium mb-3">Resumo por Faixa</h4>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Faixa (dias)</TableHead>
                      <TableHead className="text-right">Quantidade</TableHead>
                      <TableHead className="text-right">Valor Total</TableHead>
                      <TableHead className="text-right">Valor Médio</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agingData.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.range}</TableCell>
                        <TableCell className="text-right">{item.count.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          R$ {item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          R$ {item.count > 0 ? (item.value / item.count).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance ao Longo do Tempo */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance ao Longo do Tempo
          </CardTitle>
          <CardDescription>
            Evolução das métricas de mensagens por data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={lineChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="basis" dataKey="Mensagens Enviadas" stroke="#10344e" strokeWidth={3} />
              <Line type="basis" dataKey="Mensagens Entregues" stroke="#4d7c9e" strokeWidth={3} />
              <Line type="basis" dataKey="Mensagens Lidas" stroke="#2d8bba" strokeWidth={3} />
              <Line type="basis" dataKey="Respostas" stroke="#506e9a" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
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