import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { formatNumberBR } from "@/lib/utils";
import { useState } from "react";

export default function DispatchChart() {
  const { getDispatchStats, setDateFilter } = useData();
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const data = getDispatchStats();

  const handleQuickFilter = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    setDateFilter({ start, end });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  const totalDispatches = data.reduce((sum, item) => sum + item.count, 0);
  const averagePerDay = data.length > 0 ? Math.round(totalDispatches / data.length) : 0;

  return (
    <Card className="bg-gradient-card border-0 shadow-custom-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <BarChart3 className="h-5 w-5" />
              Disparos por Dia
            </CardTitle>
            <CardDescription>
              Acompanhe o volume de disparos ao longo do tempo
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant={chartType === 'line' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('line')}
            >
              <TrendingUp className="h-4 w-4" />
            </Button>
            <Button
              variant={chartType === 'bar' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('bar')}
            >
              <BarChart3 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filtros rápidos */}
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => handleQuickFilter(7)}>
            Últimos 7 dias
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleQuickFilter(14)}>
            Últimos 14 dias
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleQuickFilter(30)}>
            Últimos 30 dias
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleQuickFilter(90)}>
            Últimos 90 dias
          </Button>
        </div>

        {/* Estatísticas resumidas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-background/50 rounded-lg">
            <div className="text-sm text-muted-foreground">Total de Disparos</div>
            <div className="text-2xl font-bold text-primary">{formatNumberBR(totalDispatches)}</div>
          </div>
          <div className="p-3 bg-background/50 rounded-lg">
            <div className="text-sm text-muted-foreground">Média por Dia</div>
            <div className="text-2xl font-bold text-primary">{formatNumberBR(averagePerDay)}</div>
          </div>
          <div className="p-3 bg-background/50 rounded-lg">
            <div className="text-sm text-muted-foreground">Dias com Disparo</div>
            <div className="text-2xl font-bold text-primary">{data.length}</div>
          </div>
        </div>

        {/* Gráfico */}
        {data.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={formatDate}
                    className="text-xs"
                  />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    labelFormatter={(label) => `Data: ${formatDate(label)}`}
                    formatter={(value) => {
                      const numValue = Array.isArray(value) ? value[0] : value;
                      return [`${formatNumberBR(numValue)} disparos`, 'Quantidade'];
                    }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
                  />
                </LineChart>
              ) : (
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={formatDate}
                    className="text-xs"
                  />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    labelFormatter={(label) => `Data: ${formatDate(label)}`}
                    formatter={(value) => {
                      const numValue = Array.isArray(value) ? value[0] : value;
                      return [`${formatNumberBR(numValue)} disparos`, 'Quantidade'];
                    }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum dado disponível para exibir</p>
              <p className="text-sm">Importe dados para visualizar o gráfico</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}