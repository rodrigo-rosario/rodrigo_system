import { useState, useEffect } from "react";
import { formatDateTimeInSaoPaulo, getCurrentDateInSaoPaulo } from "@/lib/timezone-utils";

export default function GestaoAcoesUpdateDateTime() {
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    // Criar uma data de atualização independente para Gestão de Ações
    const savedDate = localStorage.getItem('gestao-acoes-last-update');
    if (savedDate) {
      setLastUpdate(new Date(savedDate));
    } else {
      // Definir data atual se não houver data salva
      const now = getCurrentDateInSaoPaulo();
      setLastUpdate(now);
      localStorage.setItem('gestao-acoes-last-update', now.toISOString());
    }

    // Listener para atualizações da AppSidebar
    const handleUpdateDateTime = () => {
      const now = getCurrentDateInSaoPaulo();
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
    return formatDateTimeInSaoPaulo(date);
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