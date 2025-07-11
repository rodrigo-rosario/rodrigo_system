import { useState, useEffect } from "react";

export default function UpdateDateTime() {
  const [updateDate, setUpdateDate] = useState('');
  const [updateTime, setUpdateTime] = useState('');

  useEffect(() => {
    const loadDateTime = () => {
      const savedDate = localStorage.getItem('updateDate');
      const savedTime = localStorage.getItem('updateTime');
      setUpdateDate(savedDate || '');
      setUpdateTime(savedTime || '');
    };

    loadDateTime();
    
    // Listener para mudanças no localStorage
    const handleStorageChange = () => {
      loadDateTime();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Também escutar mudanças locais
    const interval = setInterval(loadDateTime, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  if (!updateDate && !updateTime) {
    return null;
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR');
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    return timeStr;
  };

  return (
    <div className="text-xs text-muted-foreground">
      <div className="font-medium">Última atualização:</div>
      <div>{formatDate(updateDate)} {formatTime(updateTime)}</div>
    </div>
  );
}