import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  AlertTriangle,
  MessageSquare
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import type { DelayRange } from "@/types/data";

export default function Analytics() {
  const { messagesSent, importedData } = useData();

  // Calcular faixas de atraso
  const calculateDelayRanges = (): DelayRange[] => {
    const ranges = [
      { label: "1-7 dias", min: 1, max: 7 },
      { label: "8-30 dias", min: 8, max: 30 },
      { label: "31-60 dias", min: 31, max: 60 },
      { label: "61-90 dias", min: 61, max: 90 },
      { label: "91-120 dias", min: 91, max: 120 },
      { label: "120+ dias", min: 121, max: Infinity }
    ];

    return ranges.map(range => {
      const messagesInRange = messagesSent.filter(msg => 
        msg.atraso >= range.min && msg.atraso <= range.max
      );
      
      const valorTotal = messagesInRange.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
      const quantidade = messagesInRange.length;
      const ticketMedio = quantidade > 0 ? valorTotal / quantidade : 0;

      return {
        label: range.label,
        range: range.max === Infinity ? `${range.min}+` : `${range.min}-${range.max}`,
        quantidade,
        valorTotal,
        ticketMedio
      };
    });
  };

  const delayRanges = calculateDelayRanges();

  // Estatísticas gerais
  const totalMensagens = messagesSent.length;
  const mensagensEntregues = messagesSent.filter(m => m.status === 'Entregue').length;
  const mensagensFalha = messagesSent.filter(m => m.status === 'Falha').length;
  const percentualEntregues = totalMensagens > 0 ? (mensagensEntregues / totalMensagens) * 100 : 0;
  const percentualFalhas = totalMensagens > 0 ? (mensagensFalha / totalMensagens) * 100 : 0;

  const clientesComErro = messagesSent.filter(m => m.status === 'Falha');
  const valorTotalCobranca = messagesSent.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
  const ticketMedioGeral = totalMensagens > 0 ? valorTotalCobranca / totalMensagens : 0;

  const statCards = [
    {
      title: "Total de Mensagens",
      value: totalMensagens.toLocaleString(),
      description: "disparos realizados",
      icon: MessageSquare,
      color: "text-primary"
    },
    {
      title: "Taxa de Entrega",
      value: `${percentualEntregues.toFixed(1)}%`,
      description: "mensagens entregues",
      icon: TrendingUp,
      color: "text-success"
    },
    {
      title: "Taxa de Falhas",
      value: `${percentualFalhas.toFixed(1)}%`,
      description: "mensagens com erro",
      icon: AlertTriangle,
      color: "text-danger"
    },
    {
      title: "Valor Total",
      value: `R$ ${valorTotalCobranca.toLocaleString()}`,
      description: "em cobrança",
      icon: DollarSign,
      color: "text-warning"
    }
  ];

  return (
    <div className="space-y-6">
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
        {statCards.map((stat, index) => (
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

      {/* Análise por Faixa de Atraso */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Análise por Faixa de Atraso
          </CardTitle>
          <CardDescription>
            Distribuição de mensagens e valores por período de atraso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {delayRanges.map((range, index) => {
              const percentualQuantidade = totalMensagens > 0 ? (range.quantidade / totalMensagens) * 100 : 0;
              const percentualValor = valorTotalCobranca > 0 ? (range.valorTotal / valorTotalCobranca) * 100 : 0;
              
              return (
                <div key={index} className="p-4 bg-background/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Badge 
                        variant={index < 2 ? "default" : index < 4 ? "secondary" : "destructive"}
                        className="font-mono"
                      >
                        {range.label}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {range.quantidade} mensagens ({percentualQuantidade.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">R$ {range.valorTotal.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        {percentualValor.toFixed(1)}% do total
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Quantidade</p>
                      <p className="font-semibold">{range.quantidade}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Valor Total</p>
                      <p className="font-semibold">R$ {range.valorTotal.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Ticket Médio</p>
                      <p className="font-semibold">R$ {range.ticketMedio.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Barra de progresso visual */}
                  <div className="mt-3">
                    <div className="w-full bg-background rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          index < 2 ? 'bg-primary' : 
                          index < 4 ? 'bg-warning' : 'bg-danger'
                        }`}
                        style={{ width: `${Math.max(percentualQuantidade, 2)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Clientes com Erro */}
      {clientesComErro.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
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
              {clientesComErro.slice(0, 10).map((cliente) => (
                <div key={cliente.id} className="flex items-center justify-between p-3 bg-danger-light rounded-lg border border-danger/20">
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
                </div>
              ))}
              {clientesComErro.length > 10 && (
                <p className="text-center text-sm text-muted-foreground">
                  E mais {clientesComErro.length - 10} clientes com erro...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resumo Executivo */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Resumo Executivo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <p className="text-2xl font-bold text-primary mb-2">
                {importedData.length.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Registros Importados</p>
            </div>
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <p className="text-2xl font-bold text-success mb-2">
                R$ {ticketMedioGeral.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Ticket Médio</p>
            </div>
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <p className="text-2xl font-bold text-warning mb-2">
                {Math.round((totalMensagens / Math.max(importedData.length, 1)) * 100)}%
              </p>
              <p className="text-sm text-muted-foreground">Taxa de Conversão</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}