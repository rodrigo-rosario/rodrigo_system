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
  generateHistoricoFromImports: () => Promise<number>;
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

  // Fetch data from database - SEM FILTROS POR USUÁRIO - ACESSO TOTAL
  const fetchData = async () => {
    const environment = window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD';
    console.log(`🔄 [${environment}] Buscando dados de maiores valores - TODOS OS DADOS`);
    setLoading(true);
    
    try {
      const { data: fetchedData, error } = await supabase
        .from('maiores_valores_data')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error(`❌ [${environment}] Erro na query maiores_valores_data:`, error);
        console.error(`❌ [${environment}] Detalhes do erro:`, {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
          table: 'maiores_valores_data'
        });
        throw error;
      }
      
      console.log(`✅ [${environment}] Dados carregados:`, fetchedData?.length || 0, 'registros');
      console.log(`✅ [${environment}] Amostra dos dados:`, fetchedData?.slice(0, 2));
      setData((fetchedData || []) as MaioresValoresData[]);
      
      // Salvar sucesso em localStorage para debug
      if (environment === 'PROD') {
        try {
          const successLogs = JSON.parse(localStorage.getItem('maiores-valores-success') || '[]');
          successLogs.push({
            timestamp: new Date().toISOString(),
            function: 'fetchData',
            recordsCount: fetchedData?.length || 0
          });
          if (successLogs.length > 10) successLogs.shift();
          localStorage.setItem('maiores-valores-success', JSON.stringify(successLogs));
        } catch (logError) {
          console.error('Erro ao salvar log de sucesso:', logError);
        }
      }
    } catch (error) {
      console.error(`💥 [${environment}] Exceção ao buscar dados de maiores valores:`, error);
      
      // Salvar erro em localStorage para debug em produção
      if (environment === 'PROD') {
        try {
          const errors = JSON.parse(localStorage.getItem('maiores-valores-errors') || '[]');
          errors.push({
            timestamp: new Date().toISOString(),
            function: 'fetchData',
            error: error.toString(),
            details: error
          });
          if (errors.length > 20) errors.shift();
          localStorage.setItem('maiores-valores-errors', JSON.stringify(errors));
        } catch (logError) {
          console.error('Erro ao salvar log de erro:', logError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchHistorico = async () => {
    console.log('🔄 Buscando histórico - TODOS OS DADOS');
    try {
      const { data: fetchedHistorico, error } = await supabase
        .from('maiores_valores_historico')
        .select('*')
        .order('data_inclusao', { ascending: false });

      if (error) {
        console.error('❌ Erro na query maiores_valores_historico:', error);
        throw error;
      }
      
      console.log('✅ Histórico carregado:', fetchedHistorico?.length || 0, 'registros');
      setHistorico(fetchedHistorico || []);
    } catch (error) {
      console.error('Erro ao buscar histórico de maiores valores:', error);
    }
  };

  const fetchConsolidado = async () => {
    console.log('🔄 Buscando consolidado - TODOS OS DADOS');
    try {
      const { data: fetchedConsolidado, error } = await supabase
        .from('maiores_valores_consolidado')
        .select('*')
        .order('data_referencia', { ascending: false });

      if (error) {
        console.error('❌ Erro na query maiores_valores_consolidado:', error);
        throw error;
      }
      
      console.log('✅ Consolidado carregado:', fetchedConsolidado?.length || 0, 'registros');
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
      .insert([{ ...item, created_by: null }]); // DADOS GLOBAIS - não vinculados a usuário específico

    if (error) throw error;
    await fetchHistorico();
  };

  const generateHistoricoFromImports = async () => {
    if (!user) throw new Error('Usuário não autenticado');

    try {
      // Buscar dados importados que ainda não foram processados
      const { data: importedData, error: dataError } = await supabase
        .from('maiores_valores_data')
        .select('*')
        .order('vencimento', { ascending: true });

      if (dataError) throw dataError;

      if (!importedData || importedData.length === 0) {
        throw new Error('Nenhum dado importado encontrado');
      }

      // Agrupar por cliente e calcular informações
      const clientesMap = new Map();

      importedData.forEach((item: any) => {
        const key = `${item.cpf_cnpj}_${item.cliente}`;
        if (!clientesMap.has(key)) {
          clientesMap.set(key, {
            cpf_cnpj: item.cpf_cnpj,
            cliente: item.cliente,
            valores: [],
            vencimentos: []
          });
        }
        
        const clienteData = clientesMap.get(key);
        clienteData.valores.push(item.valor);
        clienteData.vencimentos.push(new Date(item.vencimento));
      });

      // Gerar histórico para cada cliente
      const historicoItems = [];
      const hoje = new Date();

      for (const [key, clienteData] of clientesMap.entries()) {
        const valorTotal = clienteData.valores.reduce((sum: number, valor: number) => sum + valor, 0);
        const vencimentoMaisAntigo = new Date(Math.min(...clienteData.vencimentos.map((d: Date) => d.getTime())));
        
        // Calcular dias de atraso
        const diasAtraso = Math.max(0, Math.floor((hoje.getTime() - vencimentoMaisAntigo.getTime()) / (1000 * 60 * 60 * 24)));
        
        // Determinar faixa de atraso
        let faixaAtraso = '';
        if (diasAtraso <= 7) {
          faixaAtraso = '1-7';
        } else if (diasAtraso <= 14) {
          faixaAtraso = '8-14';
        } else if (diasAtraso <= 21) {
          faixaAtraso = '15-21';
        } else {
          faixaAtraso = '22-30';
        }

        // Gerar parecer automático baseado no perfil
        let parecer = '';
        if (diasAtraso <= 7) {
          if (valorTotal >= 50000) {
            parecer = 'Cliente com histórico positivo, autorizar negociação com desconto máximo de 10%';
          } else {
            parecer = 'Cliente em dia, autorizar desconto especial';
          }
        } else if (diasAtraso <= 14) {
          parecer = 'Situação regular, oferecer parcelamento em até 6x';
        } else if (diasAtraso <= 21) {
          if (valorTotal >= 25000) {
            parecer = 'Alto valor, necessária aprovação gerencial para negociação';
          } else {
            parecer = 'Atraso moderado, negociar com desconto de até 5%';
          }
        } else {
          parecer = 'Situação crítica, contato urgente necessário';
        }

        historicoItems.push({
          data_inclusao: hoje.toISOString().split('T')[0],
          cliente: clienteData.cliente,
          cpf_cnpj: clienteData.cpf_cnpj,
          valor_total: valorTotal,
          faixa_atraso: faixaAtraso,
          dias_atraso: diasAtraso,
          parecer: parecer,
          observacoes: `Gerado automaticamente a partir dos dados importados. ${clienteData.valores.length} nota(s) fiscal(is).`,
          created_by: null  // DADOS GLOBAIS - não vinculados a usuário específico
        });
      }

      // Inserir no histórico
      if (historicoItems.length > 0) {
        const { error: insertError } = await supabase
          .from('maiores_valores_historico')
          .insert(historicoItems);

        if (insertError) throw insertError;
        
        await fetchHistorico();
        return historicoItems.length;
      }

      return 0;
    } catch (error) {
      console.error('Erro ao gerar histórico a partir das importações:', error);
      throw error;
    }
  };

  const addConsolidadoItem = async (item: Omit<MaioresValoresConsolidado, 'id' | 'created_at' | 'created_by'>) => {
    if (!user) throw new Error('Usuário não autenticado');

    const { error } = await supabase
      .from('maiores_valores_consolidado')
      .insert([{ ...item, created_by: null }]); // DADOS GLOBAIS - não vinculados a usuário específico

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
    
    // Clear all data - todos os usuários podem ver todos os dados
    const { error } = await supabase
      .from('maiores_valores_data')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Remove all records

    if (error) throw error;
    await fetchData();
  };

  // Load initial data when component mounts (no user check needed)
  useEffect(() => {
    fetchData();
    fetchHistorico();
    fetchConsolidado();
  }, []);

  // Adicionar refresh automático quando usuário muda (para garantir sincronização)
  useEffect(() => {
    if (user) {
      fetchData();
      fetchHistorico();
      fetchConsolidado();
    }
  }, [user?.id]);

  const value: MaioresValoresContextType = {
    data,
    historico,
    consolidado,
    loading,
    fetchData,
    fetchHistorico,
    fetchConsolidado,
    addHistoricoItem,
    generateHistoricoFromImports,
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