import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, TrendingUp, DollarSign, AlertTriangle, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMaioresValores } from "@/contexts/MaioresValoresContext";
import { useNavigate } from "react-router-dom";

export default function MaioresValoresDashboard() {
  const { user } = useAuth();
  const { data, getStats } = useMaioresValores();
  const navigate = useNavigate();
  
  if (!user) {
    return null;
  }

  // Dados reais do contexto
  const stats = getStats();
  
  // Analisar dados por cliente
  const clienteStats = data.reduce((acc, item) => {
    const key = `${item.cpf_cnpj}|${item.cliente}`;
    if (!acc[key]) {
      acc[key] = {
        cliente: item.cliente,
        cpf_cnpj: item.cpf_cnpj,
        valor: 0,
        registros: 0
      };
    }
    acc[key].valor += item.valor;
    acc[key].registros += 1;
    return acc;
  }, {} as Record<string, { cliente: string; cpf_cnpj: string; valor: number; registros: number }>);

  const topClientes = Object.values(clienteStats)
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 5)
    .map((cliente, index) => ({
      posicao: index + 1,
      cliente: cliente.cliente,
      valor: cliente.valor,
      percentual: stats.totalImportado > 0 ? (cliente.valor / stats.totalImportado) * 100 : 0,
      risco: cliente.valor > 500000 ? "Alto" : cliente.valor > 100000 ? "Médio" : "Baixo",
      registros: cliente.registros
    }));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  const top10Total = topClientes.slice(0, 10).reduce((sum, cliente) => sum + cliente.valor, 0);
  const concentracao = stats.totalImportado > 0 ? (top10Total / stats.totalImportado) * 100 : 0;
  const clientesRiscoAlto = topClientes.filter(cliente => cliente.risco === "Alto").length;

  const kpis = [
    {
      title: "Total em Maiores Valores",
      value: formatCurrency(stats.totalImportado),
      description: "Valor total concentrado",
      icon: DollarSign,
      color: "text-success",
      trend: `${stats.totalRegistros} registros`
    },
    {
      title: "Clientes Únicos",
      value: stats.clientesUnicos.toString(),
      description: "Total de clientes",
      icon: Users,
      color: "text-primary",
      trend: `${stats.distribucaoTipoBases.cayena} Cayena | ${stats.distribucaoTipoBases.outros} Outros`
    },
    {
      title: "Valor Médio",
      value: formatCurrency(stats.valorMedio),
      description: "Por registro",
      icon: TrendingUp,
      color: "text-warning",
      trend: `Concentração: ${concentracao.toFixed(1)}%`
    },
    {
      title: "Risco Alto",
      value: clientesRiscoAlto.toString(),
      description: "Clientes acima R$ 500k",
      icon: AlertTriangle,
      color: "text-destructive",
      trend: `${topClientes.length} no ranking`
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header centralizado */}
        <div className="text-center space-y-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/maiores-valores')} 
            className="mb-4 mx-auto flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Maiores Valores
          </Button>
          
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-foreground">
              Dashboard Executivo
            </h1>
            <h2 className="text-2xl font-semibold text-primary">
              Maiores Valores
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Visão estratégica da concentração de maiores valores e análise de risco
            </p>
          </div>
        </div>

        {/* KPIs Centralizados */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, index) => (
            <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-300 animate-fade-in">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.title}
                </CardTitle>
                <div className={`p-2 rounded-lg bg-gradient-primary/10`}>
                  <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground mb-1">
                  {kpi.value}
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  {kpi.description}
                </p>
                <Badge variant="outline" className="text-xs bg-white/50">
                  {kpi.trend}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Ranking Centralizado */}
        <div className="max-w-5xl mx-auto">
          <Card className="bg-gradient-card border-0 shadow-custom-sm animate-fade-in">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl font-bold text-foreground">
                🏆 Ranking dos Maiores Valores
              </CardTitle>
              <CardDescription className="text-lg">
                Top 5 clientes com maior concentração de valores em aberto
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table className="min-w-full">
                  <TableHeader>
                    <TableRow className="border-muted/50">
                      <TableHead className="w-20 text-center font-semibold">Posição</TableHead>
                      <TableHead className="font-semibold">Cliente</TableHead>
                      <TableHead className="text-right font-semibold">Valor Total</TableHead>
                      <TableHead className="text-right font-semibold">% do Total</TableHead>
                      <TableHead className="text-center font-semibold">Nível de Risco</TableHead>
                      <TableHead className="text-center font-semibold">Registros</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topClientes.map((cliente, index) => (
                      <TableRow 
                        key={cliente.posicao} 
                        className="hover:bg-muted/30 transition-colors border-muted/30"
                      >
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center">
                            <Badge 
                              variant="outline" 
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                                index === 0 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                index === 1 ? 'bg-gray-100 text-gray-800 border-gray-300' :
                                index === 2 ? 'bg-orange-100 text-orange-800 border-orange-300' :
                                'bg-blue-100 text-blue-800 border-blue-300'
                              }`}
                            >
                              {cliente.posicao}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="max-w-xs truncate" title={cliente.cliente}>
                            {cliente.cliente}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="font-mono text-lg font-semibold">
                            {formatCurrency(cliente.valor)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-semibold">
                              {cliente.percentual.toFixed(1)}%
                            </span>
                            <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-primary rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(cliente.percentual, 100)}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge 
                            variant={
                              cliente.risco === 'Alto' ? 'destructive' : 
                              cliente.risco === 'Médio' ? 'default' : 
                              'secondary'
                            }
                            className="font-medium"
                          >
                            {cliente.risco}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="bg-white/50">
                            {cliente.registros}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Resumo dos dados */}
              <div className="mt-6 pt-6 border-t border-muted/50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">
                      Concentração Top 5
                    </div>
                    <div className="text-xl font-bold text-primary">
                      {concentracao.toFixed(1)}%
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">
                      Clientes de Risco Alto
                    </div>
                    <div className="text-xl font-bold text-destructive">
                      {clientesRiscoAlto}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">
                      Total de Registros
                    </div>
                    <div className="text-xl font-bold text-foreground">
                      {stats.totalRegistros}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}