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
  BarChart3
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { importedData, messagesSent } = useData();
  const navigate = useNavigate();

  const stats = [
    {
      title: "Dados Importados",
      value: importedData.length.toLocaleString(),
      description: "registros na base",
      icon: Users,
      color: "text-primary"
    },
    {
      title: "Mensagens Enviadas",
      value: messagesSent.length.toLocaleString(),
      description: "disparos realizados",
      icon: MessageSquare,
      color: "text-success"
    },
    {
      title: "Taxa de Entrega",
      value: messagesSent.length > 0 ? `${((messagesSent.filter(m => m.status === 'Entregue').length / messagesSent.length) * 100).toFixed(1)}%` : "0%",
      description: "mensagens entregues",
      icon: TrendingUp,
      color: "text-success"
    },
    {
      title: "Falhas",
      value: messagesSent.filter(m => m.status === 'Falha').length.toLocaleString(),
      description: "mensagens com erro",
      icon: AlertTriangle,
      color: "text-danger"
    }
  ];

  const quickActions = [
    {
      title: "Importar Nova Base",
      description: "Faça upload de uma nova planilha",
      icon: Upload,
      action: () => navigate("/import"),
      variant: "default" as const
    },
    {
      title: "Ver Relatórios",
      description: "Analise os resultados por faixa",
      icon: FileText,
      action: () => navigate("/reports"),
      variant: "outline" as const
    },
    {
      title: "Analytics Detalhado",
      description: "Visualize métricas avançadas",
      icon: BarChart3,
      action: () => navigate("/analytics"),
      variant: "secondary" as const
    }
  ];

  return (
    <div className="space-y-6">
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
        <Badge 
          variant="secondary" 
          className="bg-success-light text-success-foreground border-success/20"
        >
          Sistema Ativo
        </Badge>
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
            {quickActions.map((action, index) => (
              <Card key={index} className="cursor-pointer hover:shadow-custom-md transition-all duration-200 group">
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
                      <Button 
                        variant={action.variant} 
                        size="sm" 
                        onClick={action.action}
                        className="w-full"
                      >
                        Acessar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      {messagesSent.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="text-xl">Atividade Recente</CardTitle>
            <CardDescription>
              Últimas mensagens processadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {messagesSent.slice(0, 5).map((message) => (
                <div key={message.id} className="flex items-center justify-between p-3 bg-background/50 rounded-lg">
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
                  <Badge 
                    variant={message.status === 'Entregue' ? 'default' : message.status === 'Falha' ? 'destructive' : 'secondary'}
                    className="text-xs"
                  >
                    {message.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}