import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ImportData, MessageSent, ReturnData, SearchResult } from '../types/data';

interface DataContextType {
  importedData: ImportData[];
  setImportedData: (data: ImportData[]) => void;
  messagesSent: MessageSent[];
  setMessagesSent: (messages: MessageSent[]) => void;
  returnData: ReturnData[];
  setReturnData: (data: ReturnData[]) => void;
  processData: () => void;
  clearData: () => void;
  crossReferenceData: () => void;
  searchByPhone: (phone: string) => SearchResult | null;
  searchByCpf: (cpf: string) => SearchResult[];
  dateFilter: { start: Date | null; end: Date | null };
  setDateFilter: (filter: { start: Date | null; end: Date | null }) => void;
  getFilteredMessages: () => MessageSent[];
  getDispatchStats: () => { date: string; count: number }[];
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
  const [returnData, setReturnData] = useState<ReturnData[]>([]);
  const [dateFilter, setDateFilter] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });

  const setImportedDataWithLog = (data: ImportData[]) => {
    // Registrar importação
    const now = new Date();
    const importRecord = {
      data: now.toLocaleDateString('pt-BR'),
      hora: now.toLocaleTimeString('pt-BR'),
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
          dataEnvio: bestPhone.dataEnvio,
          status: 'Enviado'
        };

        processed.push(message);
      }
    });

    console.log('Processados:', processed.length, 'mensagens');
    setMessagesSent(processed);
  };

  const processData = () => {
    processDataFromImported();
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

  // Cruzamento entre base de envio e retorno
  const crossReferenceData = () => {
    if (messagesSent.length === 0 || returnData.length === 0) {
      console.log('❌ Cruzamento não realizado - messagesSent:', messagesSent.length, 'returnData:', returnData.length);
      return;
    }

    console.log('🔄 Iniciando cruzamento de dados...');
    console.log('Messages sent:', messagesSent.length);
    console.log('Return data:', returnData.length);
    console.log('Sample return statuses:', returnData.slice(0, 5).map(r => r.status));
    
    let matchCount = 0;
    let failureCount = 0;

    const updatedMessages = messagesSent.map(message => {
      const returnRecord = returnData.find(ret => 
        normalizePhone(ret.telefone) === normalizePhone(message.telefone)
      );
      
      if (returnRecord) {
        matchCount++;
        console.log('Match encontrado:', message.telefone, '→', returnRecord.status);
        
        const statusMap: Record<string, string> = {
          'delivered': 'Entregue',
          'entregue': 'Entregue',
          'entregue ao cliente': 'Entregue',
          'enviado ao cliente': 'Entregue',
          'sent': 'Enviado',
          'enviado': 'Enviado',
          'failed': 'Falha',
          'falha': 'Falha',
          'error': 'Falha',
          'read': 'Lida',
          'lida': 'Lida',
          'lida pelo cliente': 'Lida'
        };
        
        const mappedStatus = statusMap[returnRecord.status.toLowerCase()] || returnRecord.status;
        
        if (mappedStatus === 'Falha') {
          failureCount++;
        }
        
        return {
          ...message,
          statusEntrega: mappedStatus,
          dataRetorno: returnRecord.data,
          horaRetorno: returnRecord.hora
        };
      }
      
      return message;
    });

    console.log('Cruzamento concluído:');
    console.log('- Matches encontrados:', matchCount);
    console.log('- Falhas identificadas:', failureCount);
    console.log('- Registros não cruzados:', messagesSent.length - matchCount);

    setMessagesSent(updatedMessages);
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
      
      // Converter data Excel se necessário
      if (typeof msg.dataEnvio === 'string' && /^\d+$/.test(msg.dataEnvio)) {
        const excelEpoch = new Date(1900, 0, 1);
        const daysOffset = parseInt(msg.dataEnvio) - 1;
        msgDate = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
        console.log('Data Excel convertida:', msg.dataEnvio, '->', msgDate.toISOString().split('T')[0]);
      } else {
        msgDate = new Date(msg.dataEnvio);
        console.log('Data normal:', msg.dataEnvio, '->', msgDate.toISOString().split('T')[0]);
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
    const grouped = filtered.reduce((acc, msg) => {
      const date = new Date(msg.dataEnvio).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const clearData = () => {
    setImportedData([]);
    setMessagesSent([]);
    setReturnData([]);
    setDateFilter({ start: null, end: null });
  };

  return (
    <DataContext.Provider 
      value={{
        importedData,
        setImportedData: setImportedDataWithLog,
        messagesSent,
        setMessagesSent,
        returnData,
        setReturnData,
        processData,
        clearData,
        crossReferenceData,
        searchByPhone,
        searchByCpf,
        dateFilter,
        setDateFilter,
        getFilteredMessages,
        getDispatchStats
      }}
    >
      {children}
    </DataContext.Provider>
  );
};