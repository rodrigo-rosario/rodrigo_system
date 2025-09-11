import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ImportData, MessageSent, SearchResult, ManualIndicator } from '../types/data';
import { supabase } from '@/integrations/supabase/client';
import { getCurrentDateInSaoPaulo, getCurrentTimeInSaoPaulo, formatDateInSaoPaulo } from '@/lib/timezone-utils';
import { useRegistroEnvio } from '@/hooks/useRegistroEnvio';
import { useDataCalculations, DataCalculations } from '@/hooks/useDataCalculations';

interface DataContextType {
  importedData: ImportData[];
  setImportedData: (data: ImportData[]) => void;
  messagesSent: MessageSent[];
  setMessagesSent: (messages: MessageSent[]) => void;
  processData: () => void;
  clearData: () => void;
  searchByPhone: (phone: string) => SearchResult | null;
  searchByCpf: (cpf: string) => SearchResult[];
  dateFilter: { start: Date | null; end: Date | null };
  setDateFilter: (filter: { start: Date | null; end: Date | null }) => void;
  getFilteredMessages: () => MessageSent[];
  getDispatchStats: () => { date: string; count: number }[];
  manualIndicators: ManualIndicator[];
  getManualIndicators: () => Promise<void>;
  updateClientData: (oldClient: MessageSent, newClient: MessageSent) => void;
  getCombinedStats: () => {
    totalMessages: number;
    delivered: number;
    read: number;
    failed: number;
    deliveryRate: number;
    readRate: number;
    errorRate: number;
  };
  refreshAllData: () => Promise<void>;
  // Nova função para cálculos centralizados
  getDataCalculations: () => DataCalculations;
  getFilteredDataCalculations: (filtros?: any) => DataCalculations;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    console.error('useData must be used within a DataProvider. Current context:', context);
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [importedData, setImportedData] = useState<ImportData[]>([]);
  const [messagesSent, setMessagesSent] = useState<MessageSent[]>([]);
  const [dateFilter, setDateFilter] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
  const [manualIndicators, setManualIndicators] = useState<ManualIndicator[]>([]);
  const [isLoadingManualIndicators, setIsLoadingManualIndicators] = useState(false);
  const { gerarRegistroEnvio } = useRegistroEnvio();

  // Hook para cálculos centralizados dos dados principais
  const dataCalculations = useDataCalculations({ dados: importedData });

  // Função para obter cálculos centralizados (sem filtros)
  const getDataCalculations = (): DataCalculations => {
    return dataCalculations;
  };

  // Função para obter cálculos com filtros aplicados
  const getFilteredDataCalculations = (filtros?: any): DataCalculations => {
    if (!filtros) return dataCalculations;
    
    // Aplicar filtros nos dados
    let dadosFiltrados = importedData;
    
    if (filtros.atrasoMinimo !== undefined) {
      dadosFiltrados = dadosFiltrados.filter(item => item.atraso >= filtros.atrasoMinimo);
    }
    
    if (filtros.atrasoMaximo !== undefined) {
      dadosFiltrados = dadosFiltrados.filter(item => item.atraso <= filtros.atrasoMaximo);
    }
    
    if (filtros.valorMinimo !== undefined) {
      dadosFiltrados = dadosFiltrados.filter(item => (item.valorAtualizado || item.valor || 0) >= filtros.valorMinimo);
    }
    
    if (filtros.valorMaximo !== undefined) {
      dadosFiltrados = dadosFiltrados.filter(item => (item.valorAtualizado || item.valor || 0) <= filtros.valorMaximo);
    }
    
    if (filtros.apenasComTelefone) {
      dadosFiltrados = dadosFiltrados.filter(item => item.telefone && item.telefone.trim() !== '');
    }

    // Criar descrição do filtro
    const descricoes = [];
    if (filtros.atrasoMinimo !== undefined || filtros.atrasoMaximo !== undefined) {
      descricoes.push(`Atraso: ${filtros.atrasoMinimo || 0}-${filtros.atrasoMaximo || '∞'} dias`);
    }
    if (filtros.valorMinimo !== undefined || filtros.valorMaximo !== undefined) {
      descricoes.push(`Valor: R$ ${filtros.valorMinimo || 0} - R$ ${filtros.valorMaximo || '∞'}`);
    }
    if (filtros.apenasComTelefone) {
      descricoes.push('Apenas com telefone');
    }
    
    const filtroDescricao = descricoes.length > 0 ? descricoes.join(', ') : 'Filtros aplicados';

    // Calcular manualmente os valores filtrados
    const totalRegistros = dadosFiltrados.length;
    const totalComTelefone = dadosFiltrados.filter(item => item.telefone && item.telefone.trim() !== '').length;
    const totalBloqueados = dadosFiltrados.filter(item => item.blocklist === 'sim' || item.isBlocked).length;
    
    const valorTotal = dadosFiltrados.reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0);
    const ticketMedio = totalRegistros > 0 ? valorTotal / totalRegistros : 0;

    // Cálculo por faixas de atraso
    const faixasAtraso = {
      dias1_7: dadosFiltrados.filter(item => item.atraso >= 1 && item.atraso <= 7).length,
      dias8_30: dadosFiltrados.filter(item => item.atraso >= 8 && item.atraso <= 30).length,
      dias31_60: dadosFiltrados.filter(item => item.atraso >= 31 && item.atraso <= 60).length,
      dias61_120: dadosFiltrados.filter(item => item.atraso >= 61 && item.atraso <= 120).length,
      dias121_mais: dadosFiltrados.filter(item => item.atraso >= 121).length,
    };

    // Valor por faixas de atraso
    const valorPorFaixa = {
      dias1_7: dadosFiltrados
        .filter(item => item.atraso >= 1 && item.atraso <= 7)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias8_30: dadosFiltrados
        .filter(item => item.atraso >= 8 && item.atraso <= 30)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias31_60: dadosFiltrados
        .filter(item => item.atraso >= 31 && item.atraso <= 60)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias61_120: dadosFiltrados
        .filter(item => item.atraso >= 61 && item.atraso <= 120)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
      dias121_mais: dadosFiltrados
        .filter(item => item.atraso >= 121)
        .reduce((sum, item) => sum + (item.valorAtualizado || item.valor || 0), 0),
    };

    return {
      totalRegistros,
      totalComTelefone,
      totalBloqueados,
      valorTotal,
      ticketMedio,
      faixasAtraso,
      valorPorFaixa,
      isFiltered: true,
      filtroDescricao
    };
  };

  // Função para limpar e normalizar nomes de clientes
  const cleanClientName = (nome: string): string => {
    if (!nome) return '';
    
    return nome
      // Remover vírgulas
      .replace(/,/g, '')
      // Remover acentos
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Remover pontuações (mantém apenas letras, números e espaços)
      .replace(/[^\w\s]/g, '')
      // Remover espaços duplicados e aparar
      .replace(/\s+/g, ' ')
      .trim()
      // Converter para caixa alta
      .toUpperCase();
  };

  // Carregar dados do Supabase ao inicializar
  React.useEffect(() => {
    loadImportedDataFromSupabase();
    loadMessagesSentFromSupabase();
    getManualIndicators(); // Carregar indicadores manuais na inicialização
  }, []);

  // Refresh automático quando o usuário volta para a página (visibility change)
  React.useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('🔄 Página visível novamente, recarregando dados gerais...');
        loadImportedDataFromSupabase();
        loadMessagesSentFromSupabase();
        getManualIndicators();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Adicionar função para refresh manual
  const refreshAllData = async () => {
    await Promise.all([
      loadImportedDataFromSupabase(),
      loadMessagesSentFromSupabase(),
      getManualIndicators()
    ]);
  };

  const processDataFromImported = (dataToProcess: ImportData[] = importedData) => {
    // Processar dados importados e gerar mensagens enviadas
    const processed: MessageSent[] = [];
    
    // Agrupar por cliente/CPF para encontrar o melhor telefone
    const groupedByClient = dataToProcess.reduce((acc, item) => {
      const key = `${item.cliente}_${item.cpfCnpjDisparo}`;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    }, {} as Record<string, ImportData[]>);

    // Processar cada grupo
    Object.values(groupedByClient).forEach(group => {
      // Filtrar apenas registros com telefone preenchido
      const withPhone = group.filter(item => 
        item.telefone && item.telefone.trim() !== ''
      );

      // Ignorar se tiver blocklist = "sim"
      const notBlocked = withPhone.filter(item => 
        !item.blocklist || item.blocklist.toLowerCase() !== 'sim'
      );

      if (notBlocked.length > 0) {
        // Selecionar telefone com menor SCORE WHATSAPP
        const bestPhone = notBlocked.reduce((prev, current) => 
          current.scoreWhatsapp < prev.scoreWhatsapp ? current : prev
        );

        const message: MessageSent = {
          id: crypto.randomUUID(),
          cliente: bestPhone.cliente,
          cpfCnpjDisparo: bestPhone.cpfCnpjDisparo,
          contrato: bestPhone.contrato,
          telefone: bestPhone.telefone,
          scoreWhatsapp: bestPhone.scoreWhatsapp,
          atraso: bestPhone.atraso,
          valorAtualizado: bestPhone.valorAtualizado,
          dataEnvio: bestPhone.dataEnvio, // Usar exatamente a data do registro importado
          status: 'Enviado'
        };

        processed.push(message);
      }
    });

    console.log('=== PROCESSAMENTO CONCLUÍDO ===');
    console.log('Total processados:', processed.length);
    console.log('Amostra de datas processadas:', processed.slice(0, 5).map(p => ({ cliente: p.cliente, dataEnvio: p.dataEnvio })));
    
    setMessagesSent(processed);
    
    // Salvar mensagens processadas no Supabase
    if (processed.length > 0) {
      saveMessagesSentToSupabase(processed).catch(error => {
        console.error('Erro ao salvar mensagens processadas no Supabase:', error);
      });
    }
  };

  const processData = () => {
    processDataFromImported();
  };

  // Carregar dados importados do Supabase da tabela de dados reais - SEM LIMITE
  const loadImportedDataFromSupabase = async () => {
    console.log('🔄 Carregando dados de importações ativas do Supabase - TODOS OS DADOS SEM LIMITE');
    try {
      const PAGE_SIZE = 1000;
      let from = 0;
      let to = PAGE_SIZE - 1;
      const allRecords: any[] = [];
      let page = 1;

      while (true) {
        const { data: records, error } = await supabase
          .from('imported_data_records')
          .select('*')
          .order('created_at', { ascending: true })
          .range(from, to);

        if (error) {
          console.error('❌ Erro ao carregar dados importados (página ' + page + '):', error);
          break;
        }

        const batch = records || [];
        console.log(`📥 Página ${page}: recebidos ${batch.length} registros`);
        allRecords.push(...batch);

        if (batch.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
        to += PAGE_SIZE;
        page += 1;
      }

      // Garantir ordem decrescente como antes
      allRecords.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      const mapped: ImportData[] = allRecords.map(record => ({
        dataEnvio: record.data_envio,
        atraso: record.atraso || 0,
        // Usar campo de pesquisa limpo para cpfCnpj (cpf_cnpj contém apenas números)
        cpfCnpj: record.cpf_cnpj || '',
        // Adicionar campo de pesquisa limpo separadamente
        cpfCnpjPesquisa: record.cpf_cnpj || '',
        cliente: cleanClientName(record.cliente || ''), // LIMPEZA DE VÍRGULAS
        contrato: record.contrato || '',
        vencimento: record.vencimento || '',
        valor: record.valor || 0,
        riscoTotal: record.risco_total || 0,
        scoreWhatsapp: record.score_whatsapp || 0,
        telefone: record.telefone || '',
        valorAtualizado: record.valor_atualizado || 0,
        valorAtualizadoRiscoTotal: record.valor_atualizado_risco_total || 0,
        // Campo informativo preserva texto descritivo (cpf_cnpj_disparo)
        cpfCnpjInformativo: record.cpf_cnpj_disparo || '',
        // Manter compatibilidade
        cpfCnpjDisparo: record.cpf_cnpj_disparo || '',
        valorMenos30: record.valor_menos30 || 0,
        riscoTotalMenos30: record.risco_total_menos30 || 0,
        qtdeContratos: record.qtde_contratos || 1, // NOVA COLUNA COM DADOS DO BANCO
        linkBoleto: record.link_boleto || '', // NOVA COLUNA COM DADOS DO BANCO
        blocklist: record.blocklist || 'não',
        isBlocked: record.is_blocked || false
      }));

      console.log('✅ Dados carregados (total):', mapped.length, 'registros');
      setImportedData(mapped);
    } catch (error) {
      console.error('Erro ao carregar dados importados:', error);
    }
  };

  // Carregar mensagens enviadas do Supabase (paginado)
  const loadMessagesSentFromSupabase = async () => {
    console.log('🔄 Carregando mensagens enviadas do Supabase - TODOS OS DADOS (paginado)');
    try {
      const PAGE_SIZE = 1000;
      let from = 0;
      let to = PAGE_SIZE - 1;
      const all: any[] = [];
      let page = 1;

      while (true) {
        const { data, error } = await supabase
          .from('messages_sent_records')
          .select('*')
          .order('created_at', { ascending: true })
          .range(from, to);

        if (error) {
          console.error('❌ Erro ao carregar mensagens (página ' + page + '):', error);
          break;
        }

        const batch = data || [];
        console.log(`📨 Página ${page}: recebidas ${batch.length} mensagens`);
        all.push(...batch);

        if (batch.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
        to += PAGE_SIZE;
        page += 1;
      }

      // Ordenar decrescente para exibição
      all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      console.log('✅ Mensagens enviadas carregadas (total):', all.length, 'registros');
      const transformedMessages: MessageSent[] = all.map(record => ({
        id: record.message_id,
        cliente: cleanClientName(record.cliente), // LIMPEZA DE VÍRGULAS
        cpfCnpjDisparo: record.cpf_cnpj_disparo,
        contrato: record.contrato,
        telefone: record.telefone,
        scoreWhatsapp: record.score_whatsapp,
        atraso: record.atraso,
        valorAtualizado: record.valor_atualizado,
        dataEnvio: record.data_envio,
        status: (record.status as "Entregue" | "Lida" | "Falha" | "Enviado") || 'Enviado',
        statusEntrega: record.status_entrega as "Entregue" | "Lida" | "Falha" | undefined
      }));
      
      setMessagesSent(transformedMessages);
    } catch (error) {
      console.error('Erro ao carregar mensagens enviadas:', error);
    }
  };

  // Salvar dados importados no Supabase
  const saveImportedDataToSupabase = async (data: ImportData[]) => {
    console.log('💾 Salvando dados importados no Supabase:', data.length, 'registros');
    try {
      const recordsToInsert = data.map(item => ({
        data_envio: item.dataEnvio,
        atraso: item.atraso,
        cpf_cnpj: item.cpfCnpj,
        cliente: item.cliente,
        contrato: item.contrato,
        vencimento: item.vencimento,
        valor: item.valor,
        risco_total: item.riscoTotal,
        score_whatsapp: item.scoreWhatsapp,
        telefone: item.telefone,
        valor_atualizado: item.valorAtualizado,
        valor_atualizado_risco_total: item.valorAtualizadoRiscoTotal,
        cpf_cnpj_disparo: item.cpfCnpjDisparo,
        valor_menos30: item.valorMenos30,
        risco_total_menos30: item.riscoTotalMenos30,
        qtde_contratos: item.qtdeContratos || 1, // NOVA COLUNA
        link_boleto: item.linkBoleto || '', // NOVA COLUNA
        blocklist: item.blocklist,
        is_blocked: item.isBlocked || false
      }));

      const { error } = await supabase
        .from('imported_data_records')
        .insert(recordsToInsert);

      if (error) {
        console.error('❌ Erro ao salvar dados importados:', error);
        throw error;
      }

      console.log('✅ Dados importados salvos no Supabase com sucesso');
    } catch (error) {
      console.error('Erro ao salvar dados importados:', error);
      throw error;
    }
  };

  // Salvar mensagens enviadas no Supabase
  const saveMessagesSentToSupabase = async (messages: MessageSent[]) => {
    console.log('💾 Salvando mensagens enviadas no Supabase:', messages.length, 'registros');
    try {
      const recordsToInsert = messages.map(message => ({
        message_id: message.id,
        cliente: message.cliente,
        cpf_cnpj_disparo: message.cpfCnpjDisparo,
        contrato: message.contrato,
        telefone: message.telefone,
        score_whatsapp: message.scoreWhatsapp,
        atraso: message.atraso,
        valor_atualizado: message.valorAtualizado,
        data_envio: message.dataEnvio,
        status: message.status,
        status_entrega: message.statusEntrega
      }));

      const { error } = await supabase
        .from('messages_sent_records')
        .insert(recordsToInsert);

      if (error) {
        console.error('❌ Erro ao salvar mensagens enviadas:', error);
        throw error;
      }

      console.log('✅ Mensagens enviadas salvas no Supabase com sucesso');
    } catch (error) {
      console.error('Erro ao salvar mensagens enviadas:', error);
      throw error;
    }
  };

  const setImportedDataWithLog = async (data: ImportData[]) => {
    console.log(`🔄 setImportedDataWithLog chamado com ${data.length} registros`);
    console.log(`📋 Primeira amostra dos dados:`, data.slice(0, 3).map(d => ({
      cliente: d.cliente,
      qtdeContratos: d.qtdeContratos,
      linkBoleto: d.linkBoleto,
      atraso: d.atraso
    })));
    
    // Registrar importação no localStorage (histórico)
    const now = getCurrentDateInSaoPaulo();
    const importRecord = {
      data: formatDateInSaoPaulo(now),
      hora: getCurrentTimeInSaoPaulo(),
      arquivo: 'dados_importados.xlsx',
      registros: data.length
    };

    const existingRecords = JSON.parse(localStorage.getItem('importRecords') || '[]');
    existingRecords.unshift(importRecord);
    localStorage.setItem('importRecords', JSON.stringify(existingRecords.slice(0, 50)));

    // Verificar block list
    const blockedContacts = JSON.parse(localStorage.getItem('blockedContacts') || '[]');
    const blockedNumbers = new Set(blockedContacts.map((contact: any) => contact.telefone));
    
    // Marcar dados bloqueados e limpar nomes de clientes
    const dataWithBlockCheck = data.map(item => ({
      ...item,
      cliente: cleanClientName(item.cliente), // LIMPEZA DE VÍRGULAS NA IMPORTAÇÃO
      isBlocked: blockedNumbers.has(item.telefoneCelular || '') || 
                 blockedNumbers.has(item.telefoneComercial || '') || 
                 blockedNumbers.has(item.telefone || '')
    }));

    setImportedData(dataWithBlockCheck);
    console.log(`✅ setImportedData executado - Dados definidos: ${dataWithBlockCheck.length} registros`);
    
    // Log específico para dados de boleto
    const clientsWithBoleto = dataWithBlockCheck.filter(record => 
      record.qtdeContratos === 1 && 
      record.linkBoleto && 
      record.linkBoleto.trim() !== '' &&
      record.atraso >= 1 && 
      record.atraso <= 15
    );
    console.log(`🎯 Clientes com critérios para 1-15-boleto: ${clientsWithBoleto.length}`);
    
    // Processar dados importados para gerar mensagens
    processDataFromImported(dataWithBlockCheck);
    console.log(`🔄 processDataFromImported executado`);
    
    // Salvar no banco após definir no estado
    if (data.length > 0) {
      try {
        await saveImportedDataToSupabase(data);
        console.log(`💾 Dados salvos no Supabase com sucesso`);
      } catch (error) {
        console.error('❌ Erro ao salvar no Supabase:', error);
      }
    }
    
    // Gerar registro de envio se tiver dados
    if (data.length > 0) {
      try {
        await gerarRegistroEnvio(data, formatDateInSaoPaulo(now), 'dados_importados.xlsx');
        console.log(`📝 Registro de envio gerado com sucesso`);
      } catch (error) {
        console.error('❌ Erro ao gerar registro de envio:', error);
      }
    }
  };

  // Função para normalizar telefones (remove +55 do início)
  const normalizePhone = (phone: string): string => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('55') && cleaned.length === 13) {
      return cleaned.substring(2);
    }
    return cleaned;
  };

  // Pesquisa por telefone
  const searchByPhone = (phone: string): SearchResult | null => {
    const normalizedPhone = normalizePhone(phone);
    const messages = messagesSent.filter(msg => 
      normalizePhone(msg.telefone) === normalizedPhone
    );
    
    if (messages.length === 0) return null;

    const firstMessage = messages[0];
    return {
      telefone: firstMessage.telefone,
      cpfCnpj: firstMessage.cpfCnpjDisparo,
      cliente: firstMessage.cliente,
      totalDisparos: messages.length,
      datasEnvio: messages.map(msg => msg.dataEnvio),
      statusEntrega: messages.map(msg => msg.statusEntrega || msg.status),
      ultimoEnvio: messages.reduce((latest, msg) => {
        // Converter data Excel se necessário para comparação
        let msgDate: Date;
        if (typeof msg.dataEnvio === 'string' && /^\d+$/.test(msg.dataEnvio)) {
          const excelEpoch = new Date(1900, 0, 1);
          const daysOffset = parseInt(msg.dataEnvio) - 1;
          msgDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
        } else {
          msgDate = new Date(msg.dataEnvio);
        }
        
        let latestDate: Date;
        if (typeof latest === 'string' && /^\d+$/.test(latest)) {
          const excelEpoch = new Date(1900, 0, 1);
          const daysOffset = parseInt(latest) - 1;
          latestDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
        } else {
          latestDate = new Date(latest);
        }
        
        return msgDate > latestDate ? msg.dataEnvio : latest;
      }, messages[0].dataEnvio)
    };
  };

  // Pesquisa por CPF
  const searchByCpf = (cpf: string): SearchResult[] => {
    const cleanCpf = cpf.replace(/\D/g, '');
    const groupedByPhone = messagesSent
      .filter(msg => {
        // Extrair apenas números do CPF/CNPJ DISPARO para comparação, mas preservar o texto original
        const msgCpfNumbers = msg.cpfCnpjDisparo.replace(/\D/g, '');
        return msgCpfNumbers === cleanCpf;
      })
      .reduce((acc, msg) => {
        const phone = normalizePhone(msg.telefone);
        if (!acc[phone]) {
          acc[phone] = [];
        }
        acc[phone].push(msg);
        return acc;
      }, {} as Record<string, MessageSent[]>);

    return Object.entries(groupedByPhone).map(([phone, messages]) => {
      const firstMessage = messages[0];
      return {
        telefone: phone,
        cpfCnpj: firstMessage.cpfCnpjDisparo,
        cliente: firstMessage.cliente,
        totalDisparos: messages.length,
        datasEnvio: messages.map(msg => msg.dataEnvio),
        statusEntrega: messages.map(msg => msg.statusEntrega || msg.status),
        ultimoEnvio: messages.reduce((latest, msg) => {
          // Converter data Excel se necessário para comparação
          let msgDate: Date;
          if (typeof msg.dataEnvio === 'string' && /^\d+$/.test(msg.dataEnvio)) {
            const excelEpoch = new Date(1900, 0, 1);
            const daysOffset = parseInt(msg.dataEnvio) - 1;
            msgDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
          } else {
            msgDate = new Date(msg.dataEnvio);
          }
          
          let latestDate: Date;
          if (typeof latest === 'string' && /^\d+$/.test(latest)) {
            const excelEpoch = new Date(1900, 0, 1);
            const daysOffset = parseInt(latest) - 1;
            latestDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
          } else {
            latestDate = new Date(latest);
          }
          
          return msgDate > latestDate ? msg.dataEnvio : latest;
        }, messages[0].dataEnvio)
      };
    });
  };

  // Filtrar mensagens por data (usando data real da linha importada, não data de importação)
  const getFilteredMessages = (): MessageSent[] => {
    if (!dateFilter.start && !dateFilter.end) return messagesSent;

    console.log('=== DEBUG FILTRO DATA (usando data_envio real) ===');
    console.log('Filtro start:', dateFilter.start);
    console.log('Filtro end:', dateFilter.end);
    console.log('Total mensagens antes do filtro:', messagesSent.length);

    const filtered = messagesSent.filter(msg => {
      let msgDate: Date;
      
      console.log('Processando mensagem com dataEnvio:', msg.dataEnvio, 'tipo:', typeof msg.dataEnvio);
      
      // Usar SEMPRE a data real da linha (dataEnvio), nunca a data de importação
      const dateToUse = msg.dataEnvio;
      console.log('Data da linha (dataEnvio) para filtro:', dateToUse);
      
      // Se a data já está em formato ISO, usar diretamente
      if (typeof dateToUse === 'string' && dateToUse.includes('T')) {
        msgDate = new Date(dateToUse);
        console.log('Data ISO convertida:', msgDate.toISOString().split('T')[0]);
      }
      // Converter data Excel se necessário  
      else if (typeof dateToUse === 'string' && /^\d+$/.test(dateToUse)) {
        const excelEpoch = new Date(1900, 0, 1);
        const daysOffset = parseInt(dateToUse) - 1;
        msgDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
        console.log('Data Excel convertida:', dateToUse, '->', msgDate.toISOString().split('T')[0]);
      } 
      // Tentar converter data brasileira dd/mm/yyyy
      else if (typeof dateToUse === 'string') {
        const brDateMatch = dateToUse.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (brDateMatch) {
          const [, day, month, year] = brDateMatch;
          msgDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          console.log('Data brasileira convertida:', dateToUse, '->', msgDate.toISOString().split('T')[0]);
        } else {
          msgDate = new Date(dateToUse);
          console.log('Data normal convertida:', dateToUse, '->', msgDate.toISOString().split('T')[0]);
        }
      } else {
        msgDate = new Date(dateToUse);
        console.log('Data padrão:', dateToUse, '->', msgDate.toISOString().split('T')[0]);
      }
      
      // Verificar se a data é válida
      if (isNaN(msgDate.getTime())) {
        console.log('Data inválida encontrada:', dateToUse);
        return false;
      }
      
      // Normalizar datas para comparação (apenas dia, sem horas)
      const msgDateOnly = new Date(msgDate.getFullYear(), msgDate.getMonth(), msgDate.getDate());
      const startDateOnly = dateFilter.start ? new Date(dateFilter.start.getFullYear(), dateFilter.start.getMonth(), dateFilter.start.getDate()) : null;
      const endDateOnly = dateFilter.end ? new Date(dateFilter.end.getFullYear(), dateFilter.end.getMonth(), dateFilter.end.getDate()) : null;
      
      const isInRange = (!startDateOnly || msgDateOnly >= startDateOnly) && (!endDateOnly || msgDateOnly <= endDateOnly);
      
      if (!isInRange) {
        console.log('Data fora do range:', msgDateOnly, 'start:', startDateOnly, 'end:', endDateOnly);
      }
      
      return isInRange;
    });

    console.log('Total mensagens após filtro:', filtered.length);
    return filtered;
  };

  // Estatísticas de disparos por dia
  const getDispatchStats = (): { date: string; count: number }[] => {
    const filtered = getFilteredMessages();
    console.log('=== ESTATÍSTICAS DE DISPAROS ===');
    console.log('Total de mensagens filtradas:', filtered.length);
    
    const grouped = filtered.reduce((acc, msg) => {
      let dateKey: string;
      
      // Processar diferentes formatos de data
      if (typeof msg.dataEnvio === 'string' && msg.dataEnvio.includes('T')) {
        // Data em formato ISO
        dateKey = new Date(msg.dataEnvio).toISOString().split('T')[0];
      } else if (typeof msg.dataEnvio === 'string' && /^\d+$/.test(msg.dataEnvio)) {
        // Data do Excel (número)
        const excelEpoch = new Date(1900, 0, 1);
        const daysOffset = parseInt(msg.dataEnvio) - 1;
        const date = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
        dateKey = date.toISOString().split('T')[0];
      } else {
        // Outros formatos
        const date = new Date(msg.dataEnvio);
        if (!isNaN(date.getTime())) {
          dateKey = date.toISOString().split('T')[0];
        } else {
          console.log('Data inválida ignorada:', msg.dataEnvio);
          return acc;
        }
      }
      
      acc[dateKey] = (acc[dateKey] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log('Dados agrupados por data:', grouped);

    return Object.entries(grouped)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  // Buscar indicadores manuais do Supabase - SEM FILTROS POR USUÁRIO - ACESSO TOTAL
  const getManualIndicators = async () => {
    // Evitar chamadas múltiplas simultâneas
    if (isLoadingManualIndicators) {
      console.log('⏸️ Carregamento de indicadores manuais já em andamento, ignorando chamada duplicada');
      return;
    }

    console.log('🔄 Buscando indicadores manuais - TODOS OS DADOS');
    setIsLoadingManualIndicators(true);
    
    try {
      const { data, error } = await supabase
        .from('manual_indicators')
        .select('*')
        .order('date', { ascending: false });

      if (error) {
        console.error('❌ Erro na query manual_indicators:', error);
        throw error;
      }
      
      console.log('✅ Indicadores manuais carregados:', data?.length || 0, 'registros');
      setManualIndicators(data || []);
    } catch (error) {
      console.error('Erro ao buscar indicadores manuais:', error);
    } finally {
      setIsLoadingManualIndicators(false);
    }
  };

  // Combinar dados manuais com dados importados para estatísticas
  const getCombinedStats = () => {
    const filteredMessages = getFilteredMessages();
    
    // Filtrar indicadores manuais pelo dateFilter se existir
    let filteredManualIndicators = manualIndicators;
    if (dateFilter.start || dateFilter.end) {
      filteredManualIndicators = manualIndicators.filter(indicator => {
        // Garantir que a data seja comparada corretamente no fuso horário local
        const indicatorDate = new Date(indicator.date + 'T00:00:00'); // Adicionar hora para evitar problemas de fuso
        const indicatorDateOnly = new Date(indicatorDate.getFullYear(), indicatorDate.getMonth(), indicatorDate.getDate());
        
        const startDateOnly = dateFilter.start ? new Date(dateFilter.start.getFullYear(), dateFilter.start.getMonth(), dateFilter.start.getDate()) : null;
        const endDateOnly = dateFilter.end ? new Date(dateFilter.end.getFullYear(), dateFilter.end.getMonth(), dateFilter.end.getDate()) : null;
        
        const isInRange = (!startDateOnly || indicatorDateOnly >= startDateOnly) && (!endDateOnly || indicatorDateOnly <= endDateOnly);
        
        console.log('DEBUG Manual Indicator Filter:', {
          indicatorDate: indicator.date,
          indicatorDateOnly: indicatorDateOnly.toISOString().split('T')[0],
          startDate: startDateOnly?.toISOString().split('T')[0],
          endDate: endDateOnly?.toISOString().split('T')[0],
          isInRange
        });
        
        return isInRange;
      });
    }

    // Somar dados das mensagens importadas
    const importedStats = {
      sent: filteredMessages.length,
      delivered: filteredMessages.filter(msg => msg.statusEntrega === 'Entregue').length,
      read: filteredMessages.filter(msg => msg.statusEntrega === 'Lida').length,
      failed: filteredMessages.filter(msg => msg.statusEntrega === 'Falha').length,
    };

    // Somar dados dos indicadores manuais
    const manualStats = filteredManualIndicators.reduce(
      (acc, indicator) => ({
        sent: acc.sent + indicator.messages_sent,
        delivered: acc.delivered + indicator.messages_delivered,
        read: acc.read + indicator.messages_read,
        failed: acc.failed + indicator.messages_error,
      }),
      { sent: 0, delivered: 0, read: 0, failed: 0 }
    );

    // Combinar totais
    const totalMessages = importedStats.sent + manualStats.sent;
    const totalDelivered = importedStats.delivered + manualStats.delivered;
    const totalRead = importedStats.read + manualStats.read;
    const totalFailed = importedStats.failed + manualStats.failed;

    const deliveryRate = totalMessages > 0 ? (totalDelivered / totalMessages) * 100 : 0;
    const readRate = totalDelivered > 0 ? (totalRead / totalDelivered) * 100 : 0;
    const errorRate = totalMessages > 0 ? (totalFailed / totalMessages) * 100 : 0;

    return {
      totalMessages,
      delivered: totalDelivered,
      read: totalRead,
      failed: totalFailed,
      deliveryRate,
      readRate,
      errorRate,
    };
  };

  // Atualizar dados de um cliente específico
  const updateClientData = (oldClient: MessageSent, newClient: MessageSent) => {
    setMessagesSent(prevMessages => 
      prevMessages.map(message => 
        message.id === oldClient.id ? { ...message, ...newClient } : message
      )
    );
  };

  const clearData = async () => {
    console.log('🧹 Limpando todos os dados do sistema');
    
    // Limpar dados do Supabase
    try {
      console.log('💾 Limpando dados do Supabase...');
      
      // Limpar dados importados e derivados
      await supabase.from('imported_data_records').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('messages_sent_records').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('banco_importacoes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('registros_envio_arquivos').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('dados_historicos_detalhados').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('mensagens_historicas_detalhadas').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('dados_historicos_snapshots').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      console.log('✅ Dados do Supabase limpos com sucesso');
    } catch (error) {
      console.error('❌ Erro ao limpar dados do Supabase:', error);
    }
    
    // Limpar estado local
    setImportedData([]);
    setMessagesSent([]);
    setDateFilter({ start: null, end: null });
    setManualIndicators([]);
    
    console.log('✅ Limpeza completa finalizada');
  };

  return (
    <DataContext.Provider 
      value={{
        importedData,
        setImportedData: setImportedDataWithLog,
        messagesSent,
        setMessagesSent,
        processData,
        clearData,
        searchByPhone,
        searchByCpf,
        dateFilter,
        setDateFilter,
        getFilteredMessages,
        getDispatchStats,
        manualIndicators,
        getManualIndicators,
        updateClientData,
        getCombinedStats,
        refreshAllData,
        getDataCalculations,
        getFilteredDataCalculations
      }}
    >
      {children}
    </DataContext.Provider>
  );
};