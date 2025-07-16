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
    <div className="min-h-screen bg-gradient-subtle padding-responsive-sm">
      <div className="container-responsive spacing-responsive-md">
        {/* Header centralizado */}
        <div className="text-center spacing-responsive-sm">
          <div className="spacing-responsive-sm">
            <h1 className="text-responsive-3xl font-bold text-foreground">
              Dashboard Executivo
            </h1>
            <h2 className="text-responsive-2xl font-semibold text-primary">
              Maiores Valores
            </h2>
            <p className="text-responsive-base text-muted-foreground container-sm text-wrap-responsive">
              Visão estratégica da concentração de maiores valores e análise de risco
            </p>
          </div>
        </div>

        {/* KPIs Centralizados */}
        <div className="grid-responsive-4 gap-4 sm:gap-6">
          {kpis.map((kpi, index) => (
            <Card key={index} className="card-responsive bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-300 animate-fade-in">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 px-3 sm:px-6 pt-4 sm:pt-6">
                <CardTitle className="text-responsive-sm font-medium text-muted-foreground text-wrap-responsive">
                  {kpi.title}
                </CardTitle>
                <div className={`p-1.5 sm:p-2 rounded-lg bg-gradient-primary/10`}>
                  <kpi.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${kpi.color}`} />
                </div>
              </CardHeader>
              <CardContent className="px-3 sm:px-6 pb-4 sm:pb-6">
                <div className="text-responsive-2xl font-bold text-foreground mb-1">
                  {kpi.value}
                </div>
                <p className="text-responsive-sm text-muted-foreground mb-3 text-wrap-responsive">
                  {kpi.description}
                </p>
                <Badge variant="outline" className="text-xs bg-white/50 text-wrap-responsive">
                  {kpi.trend}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Ranking Centralizado */}
        <div className="container-lg">
          <Card className="card-responsive bg-gradient-card border-0 shadow-custom-sm animate-fade-in">
            <CardHeader className="text-center padding-responsive-sm pb-4 sm:pb-6">
              <CardTitle className="text-responsive-2xl font-bold text-foreground">
                🏆 Ranking dos Maiores Valores
              </CardTitle>
              <CardDescription className="text-responsive-base text-wrap-responsive">
                Top 5 clientes com maior concentração de valores em aberto
              </CardDescription>
            </CardHeader>
            <CardContent className="px-3 sm:px-6">
              <div className="table-responsive">
                <Table className="min-w-full">
                  <TableHeader>
                    <TableRow className="border-muted/50">
                      <TableHead className="w-16 sm:w-20 text-center font-semibold text-responsive-sm">Pos.</TableHead>
                      <TableHead className="font-semibold text-responsive-sm">Cliente</TableHead>
                      <TableHead className="text-right font-semibold text-responsive-sm hide-mobile">Valor Total</TableHead>
                      <TableHead className="text-right font-semibold text-responsive-sm">% Total</TableHead>
                      <TableHead className="text-center font-semibold text-responsive-sm">Risco</TableHead>
                      <TableHead className="text-center font-semibold text-responsive-sm hide-mobile">Registros</TableHead>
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
                          <div className="max-w-32 sm:max-w-xs truncate text-wrap-responsive text-responsive-sm" title={cliente.cliente}>
                            {cliente.cliente}
                          </div>
                        </TableCell>
                        <TableCell className="text-right hide-mobile">
                          <div className="font-mono text-responsive-base font-semibold">
                            {formatCurrency(cliente.valor)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1 sm:gap-2">
                            <span className="font-semibold text-responsive-sm">
                              {cliente.percentual.toFixed(1)}%
                            </span>
                            <div className="w-8 sm:w-12 h-2 bg-muted rounded-full overflow-hidden">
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
                            className="font-medium text-xs"
                          >
                            {cliente.risco}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center hide-mobile">
                          <Badge variant="outline" className="bg-white/50 text-xs">
                            {cliente.registros}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Resumo dos dados */}
              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-muted/50">
                <div className="grid-responsive-3 gap-4 text-center">
                  <div className="spacing-responsive-sm">
                    <div className="text-responsive-sm text-muted-foreground">
                      Concentração Top 5
                    </div>
                    <div className="text-responsive-xl font-bold text-primary">
                      {concentracao.toFixed(1)}%
                    </div>
                  </div>
                  <div className="spacing-responsive-sm">
                    <div className="text-responsive-sm text-muted-foreground">
                      Clientes de Risco Alto
                    </div>
                    <div className="text-responsive-xl font-bold text-destructive">
                      {clientesRiscoAlto}
                    </div>
                  </div>
                  <div className="spacing-responsive-sm">
                    <div className="text-responsive-sm text-muted-foreground">
                      Total de Registros
                    </div>
                    <div className="text-responsive-xl font-bold text-foreground">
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