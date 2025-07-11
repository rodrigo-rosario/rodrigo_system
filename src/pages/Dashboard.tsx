import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, MessageSquare, AlertTriangle, FileText, CheckCircle, Clock, Eye, BarChart3, TrendingUp } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, Legend } from "recharts";
import DateFilterButton from "@/components/DateFilterButton";
export default function Dashboard() {
  const {
    importedData,
    messagesSent,
    getFilteredMessages,
    returnData,
    setDateFilter,
    dateFilter
  } = useData();
  
  const filteredMessages = getFilteredMessages();

  // Debug para verificar dados
  console.log('=== DEBUG DASHBOARD ===');
  console.log('ImportedData:', importedData.length);
  console.log('All messagesSent:', messagesSent.length);
  console.log('Filtered messages:', filteredMessages.length);
  console.log('Return data:', returnData.length);
  console.log('Sample messagesSent:', messagesSent[0]);
  console.log('Sample filtered:', filteredMessages[0]);
  console.log('Date filter:', JSON.stringify({ start: dateFilter.start, end: dateFilter.end }));

  // Calcular estatísticas mais detalhadas
  const totalMessages = filteredMessages.length;
  const deliveredCount = filteredMessages.filter(m => m.statusEntrega === 'Entregue' || m.status === 'Entregue').length;
  const failedCount = filteredMessages.filter(m => m.statusEntrega === 'Falha' || m.status === 'Falha').length;
  const readCount = filteredMessages.filter(m => m.statusEntrega === 'Lida' || m.status === 'Lida').length;
  const sentCount = filteredMessages.filter(m => (m.statusEntrega === 'Enviado' || m.status === 'Enviado') && (!m.statusEntrega || m.statusEntrega === 'Enviado')).length;

  // Dados para gráfico de pizza
  const pieData = [
    { name: 'Entregues', value: deliveredCount, color: 'hsl(155 60% 25%)' },
    { name: 'Lidas', value: readCount, color: 'hsl(215 85% 20%)' },
    { name: 'Enviadas', value: sentCount, color: 'hsl(40 90% 40%)' },
    { name: 'Falhas', value: failedCount, color: 'hsl(0 75% 40%)' }
  ].filter(item => item.value > 0);

  // Calcular dados por faixa de atraso
  const agingData = filteredMessages.reduce((acc, msg) => {
    const atraso = msg.atraso || 0;
    let faixa = '';
    
    if (atraso >= 1 && atraso <= 7) faixa = '1-7 dias';
    else if (atraso >= 8 && atraso <= 30) faixa = '8-30 dias';
    else if (atraso >= 31 && atraso <= 60) faixa = '31-60 dias';
    else if (atraso >= 61 && atraso <= 120) faixa = '61-120 dias';
    else if (atraso >= 121) faixa = '121+ dias';
    else return acc;

    if (!acc[faixa]) {
      acc[faixa] = { faixa, quantidade: 0, valor: 0 };
    }
    acc[faixa].quantidade += 1;
    acc[faixa].valor += msg.valorAtualizado || 0;
    
    return acc;
  }, {} as Record<string, { faixa: string; quantidade: number; valor: number }>);

  const agingChartData = Object.values(agingData);

  // Dados para gráfico de linha temporal
  const timelineData = filteredMessages.reduce((acc, msg) => {
    // Converter dataEnvio para data válida (se for número Excel)
    let msgDate: Date;
    if (typeof msg.dataEnvio === 'string' && /^\d+$/.test(msg.dataEnvio)) {
      // É número Excel - converter
      const excelEpoch = new Date(1900, 0, 1);
      const daysOffset = parseInt(msg.dataEnvio) - 2; // Excel conta errado os primeiros dias
      msgDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
    } else {
      msgDate = new Date(msg.dataEnvio);
    }
    
    const date = msgDate.toISOString().split('T')[0];
    if (!acc[date]) {
      acc[date] = { date, disparos: 0, valor: 0 };
    }
    acc[date].disparos += 1;
    acc[date].valor += msg.valorAtualizado || 0;
    return acc;
  }, {} as Record<string, { date: string; disparos: number; valor: number }>);

  const timelineChartData = Object.values(timelineData)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  console.log('=== DADOS DOS GRÁFICOS ===');
  console.log('pieData:', pieData);
  console.log('agingChartData:', agingChartData);
  console.log('timelineChartData:', timelineChartData);

  const hasReturnData = returnData.length > 0;
  const processedWithReturn = filteredMessages.filter(m => m.statusEntrega).length;
  const stats = [{
    title: "Total de Disparos",
    value: totalMessages.toLocaleString(),
    description: "mensagens processadas",
    icon: MessageSquare,
    color: "text-primary"
  }, {
    title: "Taxa de Entrega",
    value: totalMessages > 0 ? `${(deliveredCount / totalMessages * 100).toFixed(1)}%` : "0%",
    description: `${deliveredCount} entregues`,
    icon: CheckCircle,
    color: "text-success"
  }, {
    title: "Valor Total",
    value: `R$ ${filteredMessages.reduce((sum, msg) => sum + (msg.valorAtualizado || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
    description: "em cobrança",
    icon: TrendingUp,
    color: "text-info"
  }, {
    title: "Clientes Únicos",
    value: new Set(filteredMessages.map(m => m.cpfCnpjDisparo)).size.toLocaleString(),
    description: "CPFs/CNPJs distintos",
    icon: Users,
    color: "text-warning"
  }];
  return <div className="space-y-6">
      {/* Header e Filtros */}
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Dashboard Analítico
          </h1>
          <p className="text-muted-foreground">
            Visões analíticas completas do sistema de cobrança
          </p>
        </div>
        
        <DateFilterButton 
          onDateRangeChange={(start, end) => setDateFilter({ start, end })}
          className="flex-wrap"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200">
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
          </Card>
        ))}
      </div>

      {/* Gráficos Analíticos */}
      {totalMessages === 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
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
        </Card>
      )}
      {totalMessages > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value, name) => [
                        `${value} (${((value as number) / totalMessages * 100).toFixed(1)}%)`,
                        name
                      ]}
                    />
                    <Legend />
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
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agingChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="faixa" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'quantidade' ? `${value} clientes` : `R$ ${(value as number).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                        name === 'quantidade' ? 'Quantidade' : 'Valor Total'
                      ]}
                    />
                    <Legend />
                    <Bar yAxisId="left" dataKey="quantidade" fill="hsl(215 85% 20%)" name="quantidade" />
                    <Bar yAxisId="right" dataKey="valor" fill="hsl(155 60% 25%)" name="valor" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Gráfico de Linha Temporal */}
      {timelineChartData.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Evolução Temporal
            </CardTitle>
            <CardDescription>
              Disparos e valores ao longo do tempo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('pt-BR')}
                  />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString('pt-BR')}
                    formatter={(value, name) => [
                      name === 'disparos' ? `${value} disparos` : `R$ ${(value as number).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                      name === 'disparos' ? 'Disparos' : 'Valor Total'
                    ]}
                  />
                  <Legend />
                  <Line 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="disparos" 
                    stroke="hsl(215 85% 20%)" 
                    strokeWidth={2}
                    name="disparos"
                  />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="valor" 
                    stroke="hsl(155 60% 25%)" 
                    strokeWidth={2}
                    name="valor"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-success/10 rounded-lg border border-success/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <span className="font-medium text-sm">Entregues</span>
                </div>
                <p className="text-2xl font-bold text-success">{deliveredCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? (deliveredCount / totalMessages * 100).toFixed(1) : 0}% do total
                </p>
              </div>
              
              <div className="p-4 bg-info/10 rounded-lg border border-info/20">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="h-4 w-4 text-info" />
                  <span className="font-medium text-sm">Lidas</span>
                </div>
                <p className="text-2xl font-bold text-info">{readCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? (readCount / totalMessages * 100).toFixed(1) : 0}% do total
                </p>
              </div>
              
              <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-warning" />
                  <span className="font-medium text-sm">Enviadas</span>
                </div>
                <p className="text-2xl font-bold text-warning">{sentCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? (sentCount / totalMessages * 100).toFixed(1) : 0}% do total
                </p>
              </div>
              
              <div className="p-4 bg-danger/10 rounded-lg border border-danger/20">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-danger" />
                  <span className="font-medium text-sm">Falhas</span>
                </div>
                <p className="text-2xl font-bold text-danger">{failedCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? (failedCount / totalMessages * 100).toFixed(1) : 0}% do total
                </p>
              </div>
            </div>
            
            {processedWithReturn < totalMessages && (
              <div className="mt-4 p-3 bg-warning/10 rounded-lg border border-warning/20">
                <div className="flex items-center gap-2 text-warning">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {totalMessages - processedWithReturn} mensagens ainda não foram cruzadas com a base de retorno
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>;
}