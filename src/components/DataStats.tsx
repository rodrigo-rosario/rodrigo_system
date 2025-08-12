import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info, Filter } from 'lucide-react';
import { DataCalculations, formatarValor, formatarNumero } from '@/hooks/useDataCalculations';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface DataStatsProps {
  calculations: DataCalculations;
  showDetailed?: boolean;
  className?: string;
}

/**
 * Componente centralizado para exibir estatísticas de dados
 * Usa fonte única de cálculos para garantir consistência
 */
export const DataStats: React.FC<DataStatsProps> = ({ 
  calculations, 
  showDetailed = false,
  className = ""
}) => {
  const {
    totalRegistros,
    totalComTelefone,
    totalBloqueados,
    valorTotal,
    ticketMedio,
    faixasAtraso,
    valorPorFaixa,
    isFiltered,
    filtroDescricao
  } = calculations;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Indicador de filtro aplicado */}
      {isFiltered && (
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <Filter className="h-4 w-4 text-blue-600" />
          <span className="text-sm text-blue-800">
            <strong>Dados Filtrados:</strong> {filtroDescricao}
          </span>
          <Badge variant="secondary" className="text-xs">
            {formatarNumero(totalRegistros)} de todos os registros
          </Badge>
        </div>
      )}

      {/* Estatísticas principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isFiltered ? 'Registros Filtrados' : 'Total de Registros'}
            </CardTitle>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Quantidade total de registros {isFiltered ? 'após aplicar filtros' : 'importados'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {formatarNumero(totalRegistros)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Com Telefone</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatarNumero(totalComTelefone)}
            </div>
            <p className="text-xs text-muted-foreground">
              {((totalComTelefone / Math.max(totalRegistros, 1)) * 100).toFixed(1)}% do total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatarValor(valorTotal)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {formatarValor(ticketMedio)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Estatísticas detalhadas por faixa de atraso */}
      {showDetailed && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribuição por Faixa de Atraso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-sm font-medium text-green-800">1-7 dias</div>
                <div className="text-xl font-bold text-green-600">
                  {formatarNumero(faixasAtraso.dias1_7)}
                </div>
                <div className="text-xs text-green-600">
                  {formatarValor(valorPorFaixa.dias1_7)}
                </div>
              </div>

              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-sm font-medium text-yellow-800">8-30 dias</div>
                <div className="text-xl font-bold text-yellow-600">
                  {formatarNumero(faixasAtraso.dias8_30)}
                </div>
                <div className="text-xs text-yellow-600">
                  {formatarValor(valorPorFaixa.dias8_30)}
                </div>
              </div>

              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-sm font-medium text-orange-800">31-60 dias</div>
                <div className="text-xl font-bold text-orange-600">
                  {formatarNumero(faixasAtraso.dias31_60)}
                </div>
                <div className="text-xs text-orange-600">
                  {formatarValor(valorPorFaixa.dias31_60)}
                </div>
              </div>

              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-sm font-medium text-red-800">61-120 dias</div>
                <div className="text-xl font-bold text-red-600">
                  {formatarNumero(faixasAtraso.dias61_120)}
                </div>
                <div className="text-xs text-red-600">
                  {formatarValor(valorPorFaixa.dias61_120)}
                </div>
              </div>

              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium text-gray-800">121+ dias</div>
                <div className="text-xl font-bold text-gray-600">
                  {formatarNumero(faixasAtraso.dias121_mais)}
                </div>
                <div className="text-xs text-gray-600">
                  {formatarValor(valorPorFaixa.dias121_mais)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bloqueados */}
      {totalBloqueados > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-red-600">
              Registros Bloqueados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-600">
              {formatarNumero(totalBloqueados)}
            </div>
            <p className="text-xs text-muted-foreground">
              {((totalBloqueados / Math.max(totalRegistros, 1)) * 100).toFixed(1)}% do total
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};