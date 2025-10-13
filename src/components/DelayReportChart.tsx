import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, DollarSign } from "lucide-react";
import { useState } from "react";

interface DelayReportData {
  faixa: string;
  quantidade: number;
  valorTotal: number;
  ticketMedio: number;
}

interface DelayReportChartProps {
  data: DelayReportData[];
  title: string;
  showToggle?: boolean;
}

const chartConfig = {
  quantidade: {
    label: "Quantidade",
    color: "hsl(var(--chart-1))",
  },
  valorTotal: {
    label: "Valor Total",
    color: "hsl(var(--chart-2))",
  },
  ticketMedio: {
    label: "Ticket Médio",
    color: "hsl(var(--chart-3))",
  },
};

export default function DelayReportChart({ data, title, showToggle = true }: DelayReportChartProps) {
  const [chartType, setChartType] = useState<'quantidade' | 'valor' | 'ticket'>('quantidade');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const getChartData = () => {
    return data.map(item => ({
      ...item,
      displayValue: chartType === 'quantidade' 
        ? item.quantidade 
        : chartType === 'valor' 
        ? item.valorTotal 
        : item.ticketMedio
    }));
  };

  const getYAxisFormatter = () => {
    if (chartType === 'quantidade') return formatNumber;
    return formatCurrency;
  };

  const getTooltipFormatter = (value: number, name: string) => {
    if (name === 'displayValue') {
      if (chartType === 'quantidade') {
        return [formatNumber(value), 'Clientes'];
      } else if (chartType === 'valor') {
        return [formatCurrency(value), 'Valor Total'];
      } else {
        return [formatCurrency(value), 'Ticket Médio'];
      }
    }
    return [value, name];
  };

  const chartData = getChartData();
  const totalClientes = data.reduce((sum, item) => sum + item.quantidade, 0);
  const totalValor = data.reduce((sum, item) => sum + item.valorTotal, 0);
  const ticketMedioGeral = totalClientes > 0 ? totalValor / totalClientes : 0;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        </div>
        
        {/* Métricas resumo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
            <BarChart3 className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-medium">Total Clientes</p>
              <p className="text-lg font-bold">{formatNumber(totalClientes)}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
            <DollarSign className="h-5 w-5 text-green-600" />
            <div>
              <p className="text-sm font-medium">Valor Total</p>
              <p className="text-lg font-bold text-green-600">{formatCurrency(totalValor)}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
            <TrendingUp className="h-5 w-5 text-orange-600" />
            <div>
              <p className="text-sm font-medium">Ticket Médio</p>
              <p className="text-lg font-bold text-orange-600">{formatCurrency(ticketMedioGeral)}</p>
            </div>
          </div>
        </div>

        {/* Toggle buttons para diferentes visualizações */}
        {showToggle && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant={chartType === 'quantidade' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('quantidade')}
              className="flex items-center gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Quantidade de Clientes
            </Button>
            <Button
              variant={chartType === 'valor' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('valor')}
              className="flex items-center gap-2"
            >
              <DollarSign className="h-4 w-4" />
              Valor Total
            </Button>
            <Button
              variant={chartType === 'ticket' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('ticket')}
              className="flex items-center gap-2"
            >
              <TrendingUp className="h-4 w-4" />
              Ticket Médio
            </Button>
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="faixa" 
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <YAxis tickFormatter={getYAxisFormatter()} />
              <ChartTooltip 
                content={<ChartTooltipContent formatter={getTooltipFormatter} />}
              />
              <Bar 
                dataKey="displayValue" 
                fill={chartType === 'quantidade' 
                  ? 'var(--color-quantidade)' 
                  : chartType === 'valor' 
                  ? 'var(--color-valorTotal)' 
                  : 'var(--color-ticketMedio)'
                }
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}