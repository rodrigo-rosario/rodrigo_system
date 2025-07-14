import React, { createContext, useContext, useState, useEffect } from 'react';
import { formatDateTimeInSaoPaulo, getCurrentDateInSaoPaulo } from '@/lib/timezone-utils';

interface UpdateDateTimeContextType {
  lastUpdateDateTime: Date | null;
  setLastUpdateDateTime: (date: Date) => void;
  formatDateTime: (date: Date | null) => string;
}

const UpdateDateTimeContext = createContext<UpdateDateTimeContextType | undefined>(undefined);

export const useUpdateDateTime = () => {
  const context = useContext(UpdateDateTimeContext);
  if (!context) {
    throw new Error('useUpdateDateTime must be used within an UpdateDateTimeProvider');
  }
  return context;
};

export const UpdateDateTimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lastUpdateDateTime, setLastUpdateDateTimeState] = useState<Date | null>(null);

  // Carregar data/hora salva do localStorage
  useEffect(() => {
    const saved = localStorage.getItem('maiores-valores-last-update');
    if (saved) {
      setLastUpdateDateTimeState(new Date(saved));
    }
  }, []);

  const setLastUpdateDateTime = (date: Date) => {
    setLastUpdateDateTimeState(date);
    localStorage.setItem('maiores-valores-last-update', date.toISOString());
  };

  const formatDateTime = (date: Date | null) => {
    if (!date) return '';
    return formatDateTimeInSaoPaulo(date);
  };

  return (
    <UpdateDateTimeContext.Provider
      value={{
        lastUpdateDateTime,
        setLastUpdateDateTime,
        formatDateTime
      }}
    >
      {children}
    </UpdateDateTimeContext.Provider>
  );
};