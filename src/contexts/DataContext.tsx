import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ImportData, MessageSent } from '../types/data';

interface DataContextType {
  importedData: ImportData[];
  setImportedData: (data: ImportData[]) => void;
  messagesSent: MessageSent[];
  setMessagesSent: (messages: MessageSent[]) => void;
  processData: () => void;
  clearData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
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

  const processData = () => {
    // Processar dados importados e gerar mensagens enviadas
    const processed: MessageSent[] = [];
    
    // Agrupar por cliente/CPF para encontrar o melhor telefone
    const groupedByClient = importedData.reduce((acc, item) => {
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
          dataEnvio: new Date().toISOString(),
          status: 'Enviado'
        };

        processed.push(message);
      }
    });

    setMessagesSent(processed);
  };

  const clearData = () => {
    setImportedData([]);
    setMessagesSent([]);
  };

  return (
    <DataContext.Provider 
      value={{
        importedData,
        setImportedData,
        messagesSent,
        setMessagesSent,
        processData,
        clearData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};