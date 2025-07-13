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
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
      {/* Header com botão voltar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/maiores-valores')} className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Dashboard Executivo - Maiores Valores
          </h1>
          <p className="text-muted-foreground">
            Visão estratégica da concentração de maiores valores
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {kpis.map((kpi, index) => (
          <Card key={index} className="bg-card/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {kpi.title}
              </CardTitle>
              <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="text-xs text-muted-foreground">
                {kpi.description}
              </p>
              <div className="flex items-center pt-1">
                <Badge variant="outline" className="text-xs">
                  {kpi.trend}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Ranking Top Clientes */}
      <Card className="bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Ranking - Top 5 Maiores Valores</CardTitle>
          <CardDescription>
            Clientes com maior concentração de valores em aberto
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Pos.</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">% Total</TableHead>
                <TableHead className="text-center">Risco</TableHead>
                <TableHead className="text-center">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topClientes.map((cliente) => (
                <TableRow key={cliente.posicao}>
                  <TableCell className="font-medium">#{cliente.posicao}</TableCell>
                  <TableCell>{cliente.cliente}</TableCell>
                  <TableCell className="text-right font-mono">
                    R$ {cliente.valor.toLocaleString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-right">
                    {cliente.percentual.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge 
                      variant={cliente.risco === 'Alto' ? 'destructive' : 'secondary'}
                    >
                      {cliente.risco}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="outline" size="sm">
                      Detalhes
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}