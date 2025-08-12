import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Eye, Filter, X } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import { DataStats } from '@/components/DataStats';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface FiltrosRelatorio {
  atrasoMinimo?: number;
  atrasoMaximo?: number;
  valorMinimo?: number;
  valorMaximo?: number;
  apenasComTelefone?: boolean;
}

/**
 * Componente para visualização prévia dos dados filtrados
 * Usa fonte única de cálculos para garantir consistência
 */
export const ReportsPreview: React.FC = () => {
  const { getDataCalculations, getFilteredDataCalculations } = useData();
  const [showFilters, setShowFilters] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosRelatorio>({});
  const [filtroAtivo, setFiltroAtivo] = useState(false);

  // Obter cálculos baseados nos filtros atuais
  const calculations = filtroAtivo 
    ? getFilteredDataCalculations(filtros)
    : getDataCalculations();

  const aplicarFiltros = () => {
    console.log('🔍 Aplicando filtros:', filtros);
    setFiltroAtivo(true);
  };

  const limparFiltros = () => {
    console.log('🧹 Limpando filtros');
    setFiltros({});
    setFiltroAtivo(false);
  };

  const exportarDados = () => {
    console.log('📊 Exportando dados filtrados:', {
      total: calculations.totalRegistros,
      filtros,
      filtroAtivo
    });
    // Implementar exportação
  };

  if (calculations.totalRegistros === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-32">
          <p className="text-muted-foreground">
            Nenhum dado importado para exibir
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho com controles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl">
            Visualização Prévia dos Dados {filtroAtivo ? 'Filtrados' : ''}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtros
            </Button>
            {filtroAtivo && (
              <Button
                variant="outline"
                size="sm"
                onClick={limparFiltros}
              >
                <X className="mr-2 h-4 w-4" />
                Limpar Filtros
              </Button>
            )}
            <Button
              variant="default"
              size="sm"
              onClick={exportarDados}
            >
              <Download className="mr-2 h-4 w-4" />
              Exportar Dados {filtroAtivo ? 'Filtrados' : ''}
            </Button>
          </div>
        </CardHeader>

        {/* Painel de filtros */}
        {showFilters && (
          <CardContent className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="space-y-2">
                <Label>Atraso Mínimo (dias)</Label>
                <Input
                  type="number"
                  placeholder="Ex: 1"
                  value={filtros.atrasoMinimo || ''}
                  onChange={(e) => setFiltros({
                    ...filtros,
                    atrasoMinimo: e.target.value ? Number(e.target.value) : undefined
                  })}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Atraso Máximo (dias)</Label>
                <Input
                  type="number"
                  placeholder="Ex: 30"
                  value={filtros.atrasoMaximo || ''}
                  onChange={(e) => setFiltros({
                    ...filtros,
                    atrasoMaximo: e.target.value ? Number(e.target.value) : undefined
                  })}
                />
              </div>

              <div className="space-y-2">
                <Label>Valor Mínimo (R$)</Label>
                <Input
                  type="number"
                  placeholder="Ex: 100"
                  value={filtros.valorMinimo || ''}
                  onChange={(e) => setFiltros({
                    ...filtros,
                    valorMinimo: e.target.value ? Number(e.target.value) : undefined
                  })}
                />
              </div>

              <div className="space-y-2">
                <Label>Valor Máximo (R$)</Label>
                <Input
                  type="number"
                  placeholder="Ex: 1000"
                  value={filtros.valorMaximo || ''}
                  onChange={(e) => setFiltros({
                    ...filtros,
                    valorMaximo: e.target.value ? Number(e.target.value) : undefined
                  })}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="apenasComTelefone"
                  checked={filtros.apenasComTelefone || false}
                  onCheckedChange={(checked) => setFiltros({
                    ...filtros,
                    apenasComTelefone: checked as boolean
                  })}
                />
                <Label htmlFor="apenasComTelefone">
                  Apenas com telefone
                </Label>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={aplicarFiltros}>
                Aplicar Filtros
              </Button>
              <Button variant="outline" onClick={limparFiltros}>
                Limpar
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Estatísticas dos dados */}
      <DataStats 
        calculations={calculations}
        showDetailed={true}
      />

      {/* Informações adicionais */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informações Importantes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              • {filtroAtivo ? 'Os dados exibidos refletem os filtros aplicados.' : 'Exibindo todos os dados importados.'}
            </p>
            <p>
              • Total de registros será incluído nos relatórios com base na seleção atual.
            </p>
            <p>
              • Dados que serão incluídos no registro de envio: <strong>{calculations.totalRegistros} registros</strong>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};