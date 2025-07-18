import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Função para formatar CPF/CNPJ
export function formatCpfCnpj(value: string | number): string {
  if (!value) return '';
  
  // Converter para string e remover todos os caracteres não numéricos
  let cleanValue = String(value).replace(/\D/g, '');
  
  // Se for formato científico (como 1.0602E+13), converter corretamente
  if (String(value).includes('E+') || String(value).includes('e+')) {
    const numValue = Number(value);
    if (!isNaN(numValue)) {
      cleanValue = Math.floor(numValue).toString();
    }
  }
  
  // Remover zeros à esquerda desnecessários, mas manter estrutura mínima
  cleanValue = cleanValue.replace(/^0+/, '') || '0';
  
  // CPF (11 dígitos)
  if (cleanValue.length === 11) {
    return cleanValue.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  
  // CNPJ (14 dígitos)
  if (cleanValue.length === 14) {
    return cleanValue.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  
  // Se não tiver 11 ou 14 dígitos, completar com zeros à esquerda se necessário
  if (cleanValue.length < 11) {
    // Assumir CPF e completar com zeros
    cleanValue = cleanValue.padStart(11, '0');
    return cleanValue.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  
  if (cleanValue.length > 11 && cleanValue.length < 14) {
    // Assumir CNPJ e completar com zeros
    cleanValue = cleanValue.padStart(14, '0');
    return cleanValue.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  
  // Se tiver mais de 14 dígitos, truncar para 14 (CNPJ)
  if (cleanValue.length > 14) {
    cleanValue = cleanValue.substring(0, 14);
    return cleanValue.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  
  return cleanValue;
}

// Função para remover máscara do CPF/CNPJ (retorna apenas números)
export function removeCpfCnpjMask(value: string | number): string {
  if (!value) return '';
  return String(value).replace(/\D/g, '');
}
