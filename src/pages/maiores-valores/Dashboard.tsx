import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, TrendingUp, DollarSign, AlertTriangle, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function MaioresValoresDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  if (!user) {
    return null;
  }

  // Dados mockados para demonstração
  const kpis = [
    {
      title: "Total em Maiores Valores",
      value: "R$ 12.5M",
      description: "Valor total concentrado",
      icon: DollarSign,
      color: "text-success",
      trend: "+5.2%"
    },
    {
      title: "Top 10 Clientes",
      value: "R$ 8.2M",
      description: "65% do total",
      icon: Users,
      color: "text-primary",
      trend: "+2.1%"
    },
    {
      title: "Concentração",
      value: "65%",
      description: "Em 10 clientes",
      icon: TrendingUp,
      color: "text-warning",
      trend: "+1.8%"
    },
    {
      title: "Risco Alto",
      value: "23",
      description: "Clientes acima R$ 500k",
      icon: AlertTriangle,
      color: "text-destructive",
      trend: "+3"
    }
  ];

  const topClientes = [
    { posicao: 1, cliente: "Empresa Alpha Ltda", valor: 1250000, percentual: 10.0, risco: "Alto" },
    { posicao: 2, cliente: "Beta Incorporações S/A", valor: 980000, percentual: 7.8, risco: "Alto" },
    { posicao: 3, cliente: "Gamma Construções", valor: 750000, percentual: 6.0, risco: "Médio" },
    { posicao: 4, cliente: "Delta Engenharia", valor: 650000, percentual: 5.2, risco: "Alto" },
    { posicao: 5, cliente: "Epsilon Holdings", valor: 580000, percentual: 4.6, risco: "Médio" },
  ];

  return (
    <div className="space-y-6">
      {/* Header com botão voltar */}
      <div className="flex items-center gap-4">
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
      <div className="grid md:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => (
          <Card key={index}>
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
      <Card>
        <CardHeader>
          <CardTitle>Ranking - Top 5 Maiores Valores</CardTitle>
          <CardDescription>
            Clientes com maior concentração de valores em aberto
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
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
        </CardContent>
      </Card>
    </div>
  );
}