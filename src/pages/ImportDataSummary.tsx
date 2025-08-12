import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import { DataStats } from '@/components/DataStats';

/**
 * Componente para mostrar resumo dos dados importados
 * Usa fonte única de cálculos para garantir consistência
 */
export const ImportDataSummary: React.FC = () => {
  const { getDataCalculations } = useData();
  const calculations = getDataCalculations();

  if (calculations.totalRegistros === 0) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center space-y-0 pb-4">
        <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
        <CardTitle className="text-lg text-green-700">
          Dados Importados
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            Resumo dos dados carregados no sistema
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Os dados são automaticamente salvos no histórico de importações.
          </p>
        </div>
        
        <DataStats 
          calculations={calculations}
          showDetailed={true}
          className="mt-4"
        />
      </CardContent>
    </Card>
  );
};

export default ImportDataSummary;