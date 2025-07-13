import { useState, useEffect } from "react";

export default function GestaoAcoesUpdateDateTime() {
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    // Criar uma data de atualização independente para Gestão de Ações
    const savedDate = localStorage.getItem('gestao-acoes-last-update');
    if (savedDate) {
      setLastUpdate(new Date(savedDate));
    } else {
      // Definir data atual se não houver data salva
      const now = new Date();
      setLastUpdate(now);
      localStorage.setItem('gestao-acoes-last-update', now.toISOString());
    }

    // Listener para atualizações da AppSidebar
    const handleUpdateDateTime = () => {
      const now = new Date();
      setLastUpdate(now);
      localStorage.setItem('gestao-acoes-last-update', now.toISOString());
    };

    // Adicionar listener para evento personalizado
    window.addEventListener('gestao-acoes-update-datetime', handleUpdateDateTime);

    return () => {
      window.removeEventListener('gestao-acoes-update-datetime', handleUpdateDateTime);
    };
  }, []);

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!lastUpdate) {
    return null;
  }

  return (
    <div className="text-xs text-muted-foreground bg-muted/20 px-3 py-1 rounded-full">
      Última atualização: {formatDateTime(lastUpdate)}
    </div>
  );
}