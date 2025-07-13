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
    returnData,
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
  const topClients = Array.from(new Set(filteredMessages.map(m => m.cpfCnpjDisparo)))
    .map(cpfCnpj => {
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
    })
    .sort((a, b) => {
      // Primeiro por valor (maior primeiro)
      if (b.valorRiscoTotal !== a.valorRiscoTotal) {
        return b.valorRiscoTotal - a.valorRiscoTotal;
      }
      // Desempate por dias (menor primeiro - mais recente)
      return a.diasAtraso - b.diasAtraso;
    })
    .slice(0, 10);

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

  // Cards de desempenho baseados nos dados manuais
  const performanceCards = [
    {
      title: "Enviadas",
      value: combinedStats.totalMessages.toLocaleString(),
      description: "Total de mensagens",
      icon: Send,
      color: "text-primary",
      onClick: () => {},
      clickable: false
    },
    {
      title: "Entregues", 
      value: combinedStats.delivered.toLocaleString(),
      description: "Mensagens entregues",
      icon: CheckCircle,
      color: "text-success",
      onClick: () => {},
      clickable: false
    },
    {
      title: "Lidas",
      value: combinedStats.read.toLocaleString(),
      description: "Mensagens lidas",
      icon: Eye,
      color: "text-info",
      onClick: () => {},
      clickable: false
    },
    {
      title: "Cliques no botão",
      value: totalButtonClicks.toLocaleString(),
      description: "Clique para detalhes",
      icon: MousePointer,
      color: "text-warning",
      onClick: () => setButtonClicksModalOpen(true),
      clickable: true
    },
    {
      title: "Falhas",
      value: combinedStats.failed.toLocaleString(),
      description: "Mensagens falhadas",
      icon: AlertTriangle,
      color: "text-destructive",
      onClick: () => {},
      clickable: false
    }
  ];

  // Dados para o funil
  const funnelData = [
    { name: "Disparos", value: combinedStats.totalMessages, color: "#3b82f6" },
    { name: "Entregues", value: combinedStats.delivered, color: "#10b981" },
    { name: "Lidas", value: combinedStats.read, color: "#8b5cf6" },
    { name: "Cliques", value: 20, color: "#f59e0b" } // Placeholder - seria calculado dos dados manuais
  ];

  return (
    <div className="space-y-6">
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
          <DateFilterButton 
            onDateRangeChange={(start, end) => setDateFilter({ start, end })} 
            className="flex-wrap" 
          />
          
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
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setFunnelModalOpen(true)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Visualizar Funil
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {performanceCards.map((card, index) => (
              <div
                key={index}
                className={`p-6 rounded-lg border bg-background/50 transition-all duration-200 ${
                  card.clickable 
                    ? "cursor-pointer hover:bg-muted/50 hover:shadow-sm" 
                    : ""
                }`}
                onClick={card.clickable ? card.onClick : undefined}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <card.icon className={`h-4 w-4 ${card.color}`} />
                  <span className="font-medium text-sm text-foreground">{card.title}</span>
                </div>
                <p className={`text-2xl font-bold mb-1 ${card.color}`}>{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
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
              {topClients.map((client, index) => (
                <TableRow key={client.cpfCnpj}>
                  <TableCell className="font-medium">{index + 1}º</TableCell>
                  <TableCell>{client.cliente}</TableCell>
                  <TableCell className="font-mono text-sm">{client.cpfCnpj}</TableCell>
                  <TableCell>
                    <Badge variant={client.diasAtraso <= 7 ? "default" : client.diasAtraso <= 30 ? "secondary" : "destructive"}>
                      {client.diasAtraso} dias
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    R$ {client.valorRiscoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              ))}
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
              {Object.entries(buttonClicksByType).length > 0 ? (
                Object.entries(buttonClicksByType).map(([buttonName, count]) => (
                  <Card key={buttonName}>
                    <CardContent className="p-4">
                      <h4 className="font-medium mb-2">{buttonName}</h4>
                      <p className="text-2xl font-bold text-primary">{count}</p>
                      <p className="text-sm text-muted-foreground">cliques registrados</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-2 text-center py-8">
                  <p className="text-muted-foreground">Nenhum clique registrado ainda</p>
                  <p className="text-sm text-muted-foreground">Adicione dados manuais para ver os detalhes dos cliques</p>
                </div>
              )}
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
            {funnelData.map((item, index) => (
              <div key={item.name} className="flex items-center space-x-4">
                <div className="w-20 text-sm font-medium">{item.name}:</div>
                <div className="flex-1">
                  <div 
                    className="h-8 rounded-lg flex items-center px-4 text-white font-bold"
                    style={{ 
                      backgroundColor: item.color,
                      width: `${(item.value / funnelData[0].value) * 100}%`,
                      minWidth: '120px'
                    }}
                  >
                    {item.value.toLocaleString()}
                  </div>
                </div>
                <div className="w-16 text-right text-sm text-muted-foreground">
                  {((item.value / funnelData[0].value) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <ClientListModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        clients={selectedClients} 
        title={modalTitle} 
        statusType={modalStatusType} 
      />
    </div>
  );
}