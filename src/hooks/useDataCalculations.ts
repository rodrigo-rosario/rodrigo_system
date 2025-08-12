import { useMemo } from 'react';
import type { ImportData } from '@/types/data';

export interface DataCalculations {
  totalRegistros: number;
  totalComTelefone: number;
  totalBloqueados: number;
  valorTotal: number;
  ticketMedio: number;
  faixasAtraso: {
    dias1_7: number;
    dias8_30: number;
    dias31_60: number;
    dias61_120: number;
    dias121_mais: number;
  };
  valorPorFaixa: {
    dias1_7: number;
    dias8_30: number;
    dias31_60: number;
    dias61_120: number;
    dias121_mais: number;
  };
  isFiltered: boolean;
  filtroDescricao?: string;
}

export interface UseDataCalculationsProps {
  dados: ImportData[];
  isFiltered?: boolean;
  filtroDescricao?: string;
}

/**
 * Hook central para cálculos de dados importados
 * Garante consistência em todas as partes do sistema
 */
export const useDataCalculations = ({ 
  dados, 
  isFiltered = false, 
  filtroDescricao 
}: UseDataCalculationsProps): DataCalculations => {
  
  return useMemo(() => {
    console.log('🧮 Calculando dados centralizados:', {
      totalDados: dados.length,
      isFiltered,
      filtroDescricao
    });

    const totalRegistros = dados.length;
    const totalComTelefone = dados.filter(item => item.telefone && item.telefone.trim() !== '').length;
    const totalBloqueados = dados.filter(item => item.blocklist === 'sim' || item.isBlocked).length;
    
    const valorTotal = dados.reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0);
    const ticketMedio = totalRegistros > 0 ? valorTotal / totalRegistros : 0;

    // Cálculo por faixas de atraso
    const faixasAtraso = {
      dias1_7: dados.filter(item => item.atraso >= 1 && item.atraso <= 7).length,
      dias8_30: dados.filter(item => item.atraso >= 8 && item.atraso <= 30).length,
      dias31_60: dados.filter(item => item.atraso >= 31 && item.atraso <= 60).length,
      dias61_120: dados.filter(item => item.atraso >= 61 && item.atraso <= 120).length,
      dias121_mais: dados.filter(item => item.atraso >= 121).length,
    };

    // Valor por faixas de atraso
    const valorPorFaixa = {
      dias1_7: dados
        .filter(item => item.atraso >= 1 && item.atraso <= 7)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias8_30: dados
        .filter(item => item.atraso >= 8 && item.atraso <= 30)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias31_60: dados
        .filter(item => item.atraso >= 31 && item.atraso <= 60)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias61_120: dados
        .filter(item => item.atraso >= 61 && item.atraso <= 120)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias121_mais: dados
        .filter(item => item.atraso >= 121)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
    };

    const result = {
      totalRegistros,
      totalComTelefone,
      totalBloqueados,
      valorTotal,
      ticketMedio,
      faixasAtraso,
      valorPorFaixa,
      isFiltered,
      filtroDescricao
    };

    console.log('✅ Cálculos centralizados concluídos:', result);
    return result;
  }, [dados, isFiltered, filtroDescricao]);
};

/**
 * Hook para dados filtrados com indicação clara de filtro aplicado
 */
export const useFilteredDataCalculations = (
  dados: ImportData[],
  filtros: any,
  filtroAtivo: boolean
): DataCalculations => {
  
  const dadosFiltrados = useMemo(() => {
    if (!filtroAtivo) return dados;
    
    // Aplicar filtros aqui conforme necessário
    let resultado = dados;
    
    // Exemplo de filtros comuns
    if (filtros?.atrasoMinimo !== undefined) {
      resultado = resultado.filter(item => item.atraso >= filtros.atrasoMinimo);
    }
    
    if (filtros?.atrasoMaximo !== undefined) {
      resultado = resultado.filter(item => item.atraso <= filtros.atrasoMaximo);
    }
    
    if (filtros?.valorMinimo !== undefined) {
      resultado = resultado.filter(item => (item.valorAtualizado || item.valor || 0) >= filtros.valorMinimo);
    }
    
    if (filtros?.valorMaximo !== undefined) {
      resultado = resultado.filter(item => (item.valorAtualizado || item.valor || 0) <= filtros.valorMaximo);
    }
    
    if (filtros?.apenasComTelefone) {
      resultado = resultado.filter(item => item.telefone && item.telefone.trim() !== '');
    }
    
    return resultado;
  }, [dados, filtros, filtroAtivo]);

  const filtroDescricao = useMemo(() => {
    if (!filtroAtivo) return undefined;
    
    const descricoes = [];
    if (filtros?.atrasoMinimo !== undefined || filtros?.atrasoMaximo !== undefined) {
      descricoes.push(`Atraso: ${filtros.atrasoMinimo || 0}-${filtros.atrasoMaximo || '∞'} dias`);
    }
    if (filtros?.valorMinimo !== undefined || filtros?.valorMaximo !== undefined) {
      descricoes.push(`Valor: R$ ${filtros.valorMinimo || 0} - R$ ${filtros.valorMaximo || '∞'}`);
    }
    if (filtros?.apenasComTelefone) {
      descricoes.push('Apenas com telefone');
    }
    
    return descricoes.length > 0 ? descricoes.join(', ') : 'Filtros aplicados';
  }, [filtros, filtroAtivo]);

  return useDataCalculations({
    dados: dadosFiltrados,
    isFiltered: filtroAtivo,
    filtroDescricao
  });
};

/**
 * Utilitários para formatação consistente
 */
export const formatarValor = (valor: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
};

export const formatarNumero = (numero: number): string => {
  return new Intl.NumberFormat('pt-BR').format(numero);
};

export const formatarPercentual = (valor: number, total: number): string => {
  if (total === 0) return '0%';
  const percentual = (valor / total) * 100;
  return `${percentual.toFixed(1)}%`;
};