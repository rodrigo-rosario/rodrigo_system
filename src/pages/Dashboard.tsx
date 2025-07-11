import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  AlertTriangle, 
  Upload, 
  FileText, 
  BarChart3,
  CheckCircle,
  Clock,
  Eye 
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useNavigate } from "react-router-dom";
import DispatchChart from "@/components/DispatchChart";

export default function Dashboard() {
  const {
    importedData,
    messagesSent,
    getFilteredMessages,
    returnData
  } = useData();
  const navigate = useNavigate();
  const filteredMessages = getFilteredMessages();
  
  // Calcular estatísticas mais detalhadas
  const totalMessages = filteredMessages.length;
  const deliveredCount = filteredMessages.filter(m => m.statusEntrega === 'Entregue' || m.status === 'Entregue').length;
  const failedCount = filteredMessages.filter(m => m.statusEntrega === 'Falha' || m.status === 'Falha').length;
  const readCount = filteredMessages.filter(m => m.statusEntrega === 'Lida' || m.status === 'Lida').length;
  const sentCount = filteredMessages.filter(m => 
    (m.statusEntrega === 'Enviado' || m.status === 'Enviado') && 
    (!m.statusEntrega || m.statusEntrega === 'Enviado')
  ).length;
  
  const totalValue = filteredMessages.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
  const uniqueClients = new Set(filteredMessages.map(m => m.cpfCnpjDisparo)).size;
  
  // Verificar se há dados de retorno processados
  const hasReturnData = returnData.length > 0;
  const processedWithReturn = filteredMessages.filter(m => m.statusEntrega).length;
  
  const stats = [{
    title: "Dados Importados",
    value: importedData.length.toLocaleString(),
    description: "registros na base",
    icon: Users,
    color: "text-primary"
  }, {
    title: "Mensagens Enviadas",
    value: totalMessages.toLocaleString(),
    description: "disparos realizados",
    icon: MessageSquare,
    color: "text-success"
  }, {
    title: "Taxa de Entrega",
    value: totalMessages > 0 ? `${((deliveredCount / totalMessages) * 100).toFixed(1)}%` : "0%",
    description: `${deliveredCount} entregues`,
    icon: CheckCircle,
    color: "text-success"
  }, {
    title: "Falhas Identificadas",
    value: failedCount.toLocaleString(),
    description: hasReturnData ? "com base de retorno" : "aguardando retorno",
    icon: AlertTriangle,
    color: "text-danger"
  }];
  const quickActions = [{
    title: "Importar Nova Base",
    description: "Faça upload de uma nova planilha",
    icon: Upload,
    action: () => navigate("/import"),
    variant: "default" as const
  }, {
    title: "Ver Relatórios",
    description: "Analise os resultados por faixa",
    icon: FileText,
    action: () => navigate("/reports"),
    variant: "outline" as const
  }, {
    title: "Analytics Detalhado",
    description: "Visualize métricas avançadas",
    icon: BarChart3,
    action: () => navigate("/analytics"),
    variant: "secondary" as const
  }];
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Dashboard de Cobrança
          </h1>
          <p className="text-muted-foreground">
            Visão geral do seu sistema de recuperação via WhatsApp
          </p>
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

      {/* Quick Actions */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="text-xl">Ações Rápidas</CardTitle>
          <CardDescription>
            Principais funcionalidades do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action, index) => <Card key={index} className="cursor-pointer hover:shadow-custom-md transition-all duration-200 group">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-accent rounded-lg group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <action.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm mb-1">{action.title}</h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        {action.description}
                      </p>
                      <Button variant={action.variant} size="sm" onClick={action.action} className="w-full">
                        Acessar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>)}
          </div>
        </CardContent>
      </Card>

      {/* Status Distribution - Only show if there's return data */}
      {hasReturnData && totalMessages > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Distribuição de Status de Retorno
            </CardTitle>
            <CardDescription>
              Análise detalhada dos status baseada na base de retorno ({processedWithReturn} de {totalMessages} processados)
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
                  {totalMessages > 0 ? ((deliveredCount / totalMessages) * 100).toFixed(1) : 0}% do total
                </p>
              </div>
              
              <div className="p-4 bg-danger/10 rounded-lg border border-danger/20">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-danger" />
                  <span className="font-medium text-sm">Falhas</span>
                </div>
                <p className="text-2xl font-bold text-danger">{failedCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? ((failedCount / totalMessages) * 100).toFixed(1) : 0}% do total
                </p>
              </div>
              
              <div className="p-4 bg-info/10 rounded-lg border border-info/20">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="h-4 w-4 text-info" />
                  <span className="font-medium text-sm">Lidas</span>
                </div>
                <p className="text-2xl font-bold text-info">{readCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? ((readCount / totalMessages) * 100).toFixed(1) : 0}% do total
                </p>
              </div>
              
              <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-warning" />
                  <span className="font-medium text-sm">Enviadas</span>
                </div>
                <p className="text-2xl font-bold text-warning">{sentCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalMessages > 0 ? ((sentCount / totalMessages) * 100).toFixed(1) : 0}% do total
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

      {/* Gráfico de Disparos */}
      {messagesSent.length > 0 && <DispatchChart />}

      {/* Recent Activity */}
      {messagesSent.length > 0 && <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="text-xl">Atividade Recente</CardTitle>
            <CardDescription>
              Últimas mensagens processadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {messagesSent.slice(0, 5).map(message => <div key={message.id} className="flex items-center justify-between p-3 bg-background/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <MessageSquare className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{message.cliente}</p>
                      <p className="text-xs text-muted-foreground">
                        {message.telefone} • R$ {message.valorAtualizado.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant={
                    message.statusEntrega === 'Entregue' || message.status === 'Entregue' ? 'default' : 
                    message.statusEntrega === 'Falha' || message.status === 'Falha' ? 'destructive' : 
                    message.statusEntrega === 'Lida' || message.status === 'Lida' ? 'secondary' :
                    'outline'
                  } className="text-xs">
                    {message.statusEntrega || message.status}
                  </Badge>
                </div>)}
            </div>
          </CardContent>
        </Card>}
    </div>;
}