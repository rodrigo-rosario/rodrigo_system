import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ImportData, MessageSent, SearchResult, ManualIndicator } from '../types/data';
import { supabase } from '@/integrations/supabase/client';
import { getCurrentDateInSaoPaulo, getCurrentTimeInSaoPaulo, formatDateInSaoPaulo } from '@/lib/timezone-utils';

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
  };

  const processData = () => {
    processDataFromImported();
  };

  const setImportedDataWithLog = (data: ImportData[]) => {
    // Registrar importação
    const now = getCurrentDateInSaoPaulo();
    const importRecord = {
      data: formatDateInSaoPaulo(now),
      hora: getCurrentTimeInSaoPaulo(),
      arquivo: 'dados_importados.xlsx', // Você pode melhorar isso passando o nome do arquivo
      registros: data.length
    };

    const existingRecords = JSON.parse(localStorage.getItem('importRecords') || '[]');
    existingRecords.unshift(importRecord);
    localStorage.setItem('importRecords', JSON.stringify(existingRecords.slice(0, 50))); // Manter apenas 50 registros

    // Verificar block list
    const blockedContacts = JSON.parse(localStorage.getItem('blockedContacts') || '[]');
    const blockedNumbers = new Set(blockedContacts.map((contact: any) => contact.telefone));
    
    // Marcar dados bloqueados
    const dataWithBlockCheck = data.map(item => ({
      ...item,
      isBlocked: blockedNumbers.has(item.telefoneCelular || '') || 
                 blockedNumbers.has(item.telefoneComercial || '') || 
                 blockedNumbers.has(item.telefone || '')
    }));

    setImportedData(dataWithBlockCheck);
    
    // Processar dados automaticamente após importação
    setTimeout(() => {
      processDataFromImported(dataWithBlockCheck);
    }, 100);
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
      .filter(msg => msg.cpfCnpjDisparo.replace(/\D/g, '') === cleanCpf)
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

  // Filtrar mensagens por data
  const getFilteredMessages = (): MessageSent[] => {
    if (!dateFilter.start && !dateFilter.end) return messagesSent;

    console.log('=== DEBUG FILTRO DATA ===');
    console.log('Filtro start:', dateFilter.start);
    console.log('Filtro end:', dateFilter.end);
    console.log('Total mensagens antes do filtro:', messagesSent.length);

    const filtered = messagesSent.filter(msg => {
      let msgDate: Date;
      
      console.log('Processando mensagem com dataEnvio:', msg.dataEnvio, 'tipo:', typeof msg.dataEnvio);
      
      // Se a data já está em formato ISO, usar diretamente
      if (typeof msg.dataEnvio === 'string' && msg.dataEnvio.includes('T')) {
        msgDate = new Date(msg.dataEnvio);
        console.log('Data ISO convertida:', msgDate.toISOString().split('T')[0]);
      }
      // Converter data Excel se necessário  
      else if (typeof msg.dataEnvio === 'string' && /^\d+$/.test(msg.dataEnvio)) {
        const excelEpoch = new Date(1900, 0, 1);
        const daysOffset = parseInt(msg.dataEnvio) - 1;
        msgDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
        console.log('Data Excel convertida:', msg.dataEnvio, '->', msgDate.toISOString().split('T')[0]);
      } 
      // Tentar converter data brasileira dd/mm/yyyy
      else if (typeof msg.dataEnvio === 'string') {
        const brDateMatch = msg.dataEnvio.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (brDateMatch) {
          const [, day, month, year] = brDateMatch;
          msgDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          console.log('Data brasileira convertida:', msg.dataEnvio, '->', msgDate.toISOString().split('T')[0]);
        } else {
          msgDate = new Date(msg.dataEnvio);
          console.log('Data normal convertida:', msg.dataEnvio, '->', msgDate.toISOString().split('T')[0]);
        }
      } else {
        msgDate = new Date(msg.dataEnvio);
        console.log('Data padrão:', msg.dataEnvio, '->', msgDate.toISOString().split('T')[0]);
      }
      
      // Verificar se a data é válida
      if (isNaN(msgDate.getTime())) {
        console.log('Data inválida encontrada:', msg.dataEnvio);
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
    const environment = window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD';
    console.log(`🔄 [${environment}] Buscando indicadores manuais - TODOS OS DADOS`);
    
    try {
      const { data, error } = await supabase
        .from('manual_indicators')
        .select('*')
        .order('date', { ascending: false });

      if (error) {
        console.error(`❌ [${environment}] Erro na query manual_indicators:`, error);
        console.error(`❌ [${environment}] Detalhes do erro:`, {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        throw error;
      }
      
      console.log(`✅ [${environment}] Indicadores manuais carregados:`, data?.length || 0, 'registros');
      console.log(`✅ [${environment}] Amostra dos dados:`, data?.slice(0, 2));
      setManualIndicators(data || []);
    } catch (error) {
      console.error(`💥 [${environment}] Exceção ao buscar indicadores manuais:`, error);
      
      // Salvar erro em localStorage para debug em produção
      if (environment === 'PROD') {
        try {
          const errors = JSON.parse(localStorage.getItem('data-context-errors') || '[]');
          errors.push({
            timestamp: new Date().toISOString(),
            function: 'getManualIndicators',
            error: error.toString(),
            details: error
          });
          if (errors.length > 20) errors.shift();
          localStorage.setItem('data-context-errors', JSON.stringify(errors));
        } catch (logError) {
          console.error('Erro ao salvar log de erro:', logError);
        }
      }
    }
  };

  // Combinar dados manuais com dados importados para estatísticas
  const getCombinedStats = () => {
    const filteredMessages = getFilteredMessages();
    
    // Filtrar indicadores manuais pelo dateFilter se existir
    let filteredManualIndicators = manualIndicators;
    if (dateFilter.start || dateFilter.end) {
      filteredManualIndicators = manualIndicators.filter(indicator => {
        const indicatorDate = new Date(indicator.date);
        const startDateOnly = dateFilter.start ? new Date(dateFilter.start.getFullYear(), dateFilter.start.getMonth(), dateFilter.start.getDate()) : null;
        const endDateOnly = dateFilter.end ? new Date(dateFilter.end.getFullYear(), dateFilter.end.getMonth(), dateFilter.end.getDate()) : null;
        
        return (!startDateOnly || indicatorDate >= startDateOnly) && (!endDateOnly || indicatorDate <= endDateOnly);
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

  const clearData = () => {
    setImportedData([]);
    setMessagesSent([]);
    setDateFilter({ start: null, end: null });
    setManualIndicators([]);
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
        getCombinedStats
      }}
    >
      {children}
    </DataContext.Provider>
  );
};