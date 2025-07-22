// Tipos de dados para o sistema de cobrança

export interface ImportData {
  dataEnvio: string; // Nova primeira coluna
  importedAt?: string; // Nova propriedade para data de importação
  atraso: number;
  // Coluna C: CPF/CNPJ limpo (apenas números) para pesquisa e cruzamento
  cpfCnpjPesquisa?: string;
  // Campo formatado para compatibilidade (baseado em cpfCnpjPesquisa)
  cpfCnpj: string;
  cliente: string;
  contrato: string;
  vencimento: string;
  valor: number;
  riscoTotal: number; // Nova coluna
  scoreWhatsapp: number;
  telefone: string;
  valorAtualizado: number;
  valorAtualizadoRiscoTotal: number; // Nova coluna
  // Coluna M: CPF/CNPJ com texto descritivo para exibição (preservado exatamente como importado)
  cpfCnpjInformativo?: string;
  // Mantido para compatibilidade (apontará para cpfCnpjInformativo)
  cpfCnpjDisparo: string;
  valorMenos30: number; // Nova coluna
  riscoTotalMenos30: number; // Nova coluna
  qtdeContratos: number; // Nova coluna
  linkBoleto?: string; // Nova coluna
  blocklist?: string;
  telefoneCelular?: string;
  telefoneComercial?: string;
  isBlocked?: boolean;
}

export interface MessageSent {
  id: string;
  cliente: string;
  cpfCnpjDisparo: string;
  contrato: string;
  telefone: string;
  scoreWhatsapp: number;
  atraso: number;
  valorAtualizado: number;
  dataEnvio: string;
  status: 'Enviado' | 'Entregue' | 'Falha' | 'Lida';
  statusEntrega?: string;
  dataRetorno?: string;
  horaRetorno?: string;
  telefoneValido?: boolean;
  possuiWhatsapp?: boolean;
  tipoLinha?: 'móvel' | 'fixo';
  operadora?: string;
}

export interface ReturnData {
  telefone: string;
  status: string;
  data: string;
  hora: string;
  template: string;
  tickets: string;
}

export interface SearchResult {
  telefone: string;
  cpfCnpj: string;
  cliente: string;
  totalDisparos: number;
  datasEnvio: string[];
  statusEntrega: string[];
  ultimoEnvio: string;
}

export interface DisparoTelefone {
  telefone: string;
  quantidade: number;
  ultimo_disparo: string;
  primeiro_disparo: string;
}

export interface DisparosStats {
  cpf_cnpj: string;
  total_disparos: number;
  telefones_disparos: DisparoTelefone[];
  ultimo_disparo: string;
  primeiro_disparo: string;
}

export interface LemitValidation {
  telefone: string;
  telefoneValido: boolean;
  possuiWhatsapp: boolean;
  tipoLinha: 'móvel' | 'fixo';
}

export interface AnalyticsData {
  totalMensagens: number;
  percentualEntregues: number;
  percentualFalhas: number;
  clientesComErro: MessageSent[];
}

export interface DelayRange {
  label: string;
  range: string;
  quantidade: number;
  valorTotal: number;
  ticketMedio: number;
}

export interface ExportRecord {
  cpfCnpj: string;
  contrato: string;
  dataHora: string;
  evento: string;
  descricao: string;
  operador: string;
}

export interface ManualIndicator {
  id: string;
  date: string;
  days_late: number;
  messages_sent: number;
  messages_delivered: number;
  messages_read: number;
  messages_error: number;
  button_clicks: string[];
  source: string;
  created_at: string;
  updated_at: string;
}