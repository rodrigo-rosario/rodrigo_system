/**
 * Utilitários para trabalhar com datas no fuso horário de São Paulo
 */

const SAO_PAULO_TIMEZONE = 'America/Sao_Paulo';

/**
 * Obtém a data atual no fuso horário de São Paulo
 */
export function getCurrentDateInSaoPaulo(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: SAO_PAULO_TIMEZONE }));
}

/**
 * Formata uma data para string no fuso horário de São Paulo
 */
export function formatDateInSaoPaulo(date: Date, options?: Intl.DateTimeFormatOptions): string {
  return date.toLocaleDateString('pt-BR', {
    timeZone: SAO_PAULO_TIMEZONE,
    ...options
  });
}

/**
 * Formata data e hora no fuso horário de São Paulo
 */
export function formatDateTimeInSaoPaulo(date: Date): string {
  return date.toLocaleString('pt-BR', {
    timeZone: SAO_PAULO_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Converte uma data para o início do dia no fuso horário de São Paulo
 */
export function getStartOfDayInSaoPaulo(date: Date): Date {
  const dateStr = formatDateInSaoPaulo(date, { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  });
  const [day, month, year] = dateStr.split('/');
  return new Date(`${year}-${month}-${day}T00:00:00.000-03:00`);
}

/**
 * Converte uma data para o final do dia no fuso horário de São Paulo
 */
export function getEndOfDayInSaoPaulo(date: Date): Date {
  const dateStr = formatDateInSaoPaulo(date, { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  });
  const [day, month, year] = dateStr.split('/');
  return new Date(`${year}-${month}-${day}T23:59:59.999-03:00`);
}

/**
 * Cria uma chave de data (YYYY-MM-DD) no fuso horário de São Paulo
 */
export function createDateKeyInSaoPaulo(date: Date): string {
  const saoPauloDate = new Date(date.toLocaleString("en-US", { timeZone: SAO_PAULO_TIMEZONE }));
  const year = saoPauloDate.getFullYear();
  const month = String(saoPauloDate.getMonth() + 1).padStart(2, '0');
  const day = String(saoPauloDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Cria uma data a partir de uma chave (YYYY-MM-DD) considerando o fuso horário de São Paulo
 */
export function createDateFromKeyInSaoPaulo(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  // Cria a data às 12:00 no fuso de São Paulo para evitar problemas de timezone
  return new Date(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T12:00:00.000-03:00`);
}

/**
 * Obtém o horário atual formatado para São Paulo
 */
export function getCurrentTimeInSaoPaulo(): string {
  return getCurrentDateInSaoPaulo().toLocaleTimeString('pt-BR', {
    timeZone: SAO_PAULO_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit'
  });
}