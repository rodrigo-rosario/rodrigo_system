import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

// Types específicos para Maiores Valores
export interface MaioresValoresData {
  id: string;
  cpf_cnpj: string;
  cliente: string;
  nota_fiscal: string;
  parcela?: string;
  vencimento: string;
  valor: number;
  tipo_base: 'cayena' | 'outros';
  data_importacao: string;
  imported_by: string;
  created_at: string;
  updated_at: string;
}

export interface MaioresValoresHistorico {
  id: string;
  data_inclusao: string;
  cliente: string;
  cpf_cnpj: string;
  valor_total: number;
  faixa_atraso: string;
  dias_atraso: number;
  parecer: string;
  observacoes: string;
  created_at: string;
  created_by?: string;
}

export interface MaioresValoresConsolidado {
  id: string;
  data_referencia: string;
  descricao: string;
  faixa_1_7: number;
  faixa_8_14: number;
  faixa_15_21: number;
  faixa_22_30: number;
  total_geral: number;
  percentual_total: number;
  quantidade_clientes: number;
  observacoes?: string;
  created_by?: string;
}

interface MaioresValoresStats {
  totalImportado: number;
  totalRegistros: number;
  valorMedio: number;
  clientesUnicos: number;
  distribucaoTipoBases: {
    cayena: number;
    outros: number;
  };
}

interface MaioresValoresContextType {
  // Data states
  data: MaioresValoresData[];
  historico: MaioresValoresHistorico[];
  consolidado: MaioresValoresConsolidado[];
  loading: boolean;
  
  // Data operations
  fetchData: () => Promise<void>;
  fetchHistorico: () => Promise<void>;
  fetchConsolidado: () => Promise<void>;
  
  // CRUD operations
  addHistoricoItem: (item: Omit<MaioresValoresHistorico, 'id' | 'created_at' | 'created_by'>) => Promise<void>;
  addConsolidadoItem: (item: Omit<MaioresValoresConsolidado, 'id' | 'created_at' | 'created_by'>) => Promise<void>;
  updateHistoricoItem: (id: string, item: Partial<MaioresValoresHistorico>) => Promise<void>;
  updateConsolidadoItem: (id: string, item: Partial<MaioresValoresConsolidado>) => Promise<void>;
  deleteHistoricoItem: (id: string) => Promise<void>;
  deleteConsolidadoItem: (id: string) => Promise<void>;
  
  // Statistics and analytics
  getStats: () => MaioresValoresStats;
  getFilteredData: (filters: {
    cliente?: string;
    cpfCnpj?: string;
    tipoBase?: 'cayena' | 'outros';
    dataInicio?: string;
    dataFim?: string;
    valorMin?: number;
    valorMax?: number;
  }) => MaioresValoresData[];
  
  // Clear data
  clearAllData: () => Promise<void>;
}

const MaioresValoresContext = createContext<MaioresValoresContextType | undefined>(undefined);

export const useMaioresValores = (): MaioresValoresContextType => {
  const context = useContext(MaioresValoresContext);
  if (!context) {
    throw new Error('useMaioresValores must be used within a MaioresValoresProvider');
  }
  return context;
};

interface MaioresValoresProviderProps {
  children: React.ReactNode;
}

export const MaioresValoresProvider: React.FC<MaioresValoresProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [data, setData] = useState<MaioresValoresData[]>([]);
  const [historico, setHistorico] = useState<MaioresValoresHistorico[]>([]);
  const [consolidado, setConsolidado] = useState<MaioresValoresConsolidado[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch data from database
  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data: fetchedData, error } = await supabase
        .from('maiores_valores_data')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setData((fetchedData || []) as MaioresValoresData[]);
    } catch (error) {
      console.error('Erro ao buscar dados de maiores valores:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistorico = async () => {
    if (!user) return;
    
    try {
      const { data: fetchedHistorico, error } = await supabase
        .from('maiores_valores_historico')
        .select('*')
        .order('data_inclusao', { ascending: false });

      if (error) throw error;
      setHistorico(fetchedHistorico || []);
    } catch (error) {
      console.error('Erro ao buscar histórico de maiores valores:', error);
    }
  };

  const fetchConsolidado = async () => {
    if (!user) return;
    
    try {
      const { data: fetchedConsolidado, error } = await supabase
        .from('maiores_valores_consolidado')
        .select('*')
        .order('data_referencia', { ascending: false });

      if (error) throw error;
      setConsolidado(fetchedConsolidado || []);
    } catch (error) {
      console.error('Erro ao buscar consolidado de maiores valores:', error);
    }
  };

  // CRUD operations
  const addHistoricoItem = async (item: Omit<MaioresValoresHistorico, 'id' | 'created_at' | 'created_by'>) => {
    if (!user) throw new Error('Usuário não autenticado');

    const { error } = await supabase
      .from('maiores_valores_historico')
      .insert([{ ...item, created_by: user.id }]);

    if (error) throw error;
    await fetchHistorico();
  };

  const addConsolidadoItem = async (item: Omit<MaioresValoresConsolidado, 'id' | 'created_at' | 'created_by'>) => {
    if (!user) throw new Error('Usuário não autenticado');

    const { error } = await supabase
      .from('maiores_valores_consolidado')
      .insert([{ ...item, created_by: user.id }]);

    if (error) throw error;
    await fetchConsolidado();
  };

  const updateHistoricoItem = async (id: string, item: Partial<MaioresValoresHistorico>) => {
    const { error } = await supabase
      .from('maiores_valores_historico')
      .update(item)
      .eq('id', id);

    if (error) throw error;
    await fetchHistorico();
  };

  const updateConsolidadoItem = async (id: string, item: Partial<MaioresValoresConsolidado>) => {
    const { error } = await supabase
      .from('maiores_valores_consolidado')
      .update(item)
      .eq('id', id);

    if (error) throw error;
    await fetchConsolidado();
  };

  const deleteHistoricoItem = async (id: string) => {
    const { error } = await supabase
      .from('maiores_valores_historico')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await fetchHistorico();
  };

  const deleteConsolidadoItem = async (id: string) => {
    const { error } = await supabase
      .from('maiores_valores_consolidado')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await fetchConsolidado();
  };

  // Statistics
  const getStats = (): MaioresValoresStats => {
    const totalImportado = data.reduce((sum, item) => sum + item.valor, 0);
    const totalRegistros = data.length;
    const valorMedio = totalRegistros > 0 ? totalImportado / totalRegistros : 0;
    const clientesUnicos = new Set(data.map(item => item.cpf_cnpj)).size;
    
    const distribucaoTipoBases = {
      cayena: data.filter(item => item.tipo_base === 'cayena').length,
      outros: data.filter(item => item.tipo_base === 'outros').length
    };

    return {
      totalImportado,
      totalRegistros,
      valorMedio,
      clientesUnicos,
      distribucaoTipoBases
    };
  };

  const getFilteredData = (filters: {
    cliente?: string;
    cpfCnpj?: string;
    tipoBase?: 'cayena' | 'outros';
    dataInicio?: string;
    dataFim?: string;
    valorMin?: number;
    valorMax?: number;
  }): MaioresValoresData[] => {
    return data.filter(item => {
      if (filters.cliente && !item.cliente.toLowerCase().includes(filters.cliente.toLowerCase())) {
        return false;
      }
      if (filters.cpfCnpj && !item.cpf_cnpj.includes(filters.cpfCnpj)) {
        return false;
      }
      if (filters.tipoBase && item.tipo_base !== filters.tipoBase) {
        return false;
      }
      if (filters.dataInicio && item.vencimento < filters.dataInicio) {
        return false;
      }
      if (filters.dataFim && item.vencimento > filters.dataFim) {
        return false;
      }
      if (filters.valorMin && item.valor < filters.valorMin) {
        return false;
      }
      if (filters.valorMax && item.valor > filters.valorMax) {
        return false;
      }
      return true;
    });
  };

  const clearAllData = async () => {
    if (!user) throw new Error('Usuário não autenticado');
    
    // Clear only data imported by current user or if user has admin permissions
    const { error } = await supabase
      .from('maiores_valores_data')
      .delete()
      .eq('imported_by', user.id);

    if (error) throw error;
    await fetchData();
  };

  // Load initial data
  useEffect(() => {
    if (user) {
      fetchData();
      fetchHistorico();
      fetchConsolidado();
    }
  }, [user]);

  const value: MaioresValoresContextType = {
    data,
    historico,
    consolidado,
    loading,
    fetchData,
    fetchHistorico,
    fetchConsolidado,
    addHistoricoItem,
    addConsolidadoItem,
    updateHistoricoItem,
    updateConsolidadoItem,
    deleteHistoricoItem,
    deleteConsolidadoItem,
    getStats,
    getFilteredData,
    clearAllData
  };

  return (
    <MaioresValoresContext.Provider value={value}>
      {children}
    </MaioresValoresContext.Provider>
  );
};