-- Criar tabela para persistir dados importados
CREATE TABLE public.imported_data_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_envio TEXT NOT NULL,
  atraso INTEGER NOT NULL DEFAULT 0,
  cpf_cnpj TEXT NOT NULL,
  cliente TEXT NOT NULL,
  contrato TEXT NOT NULL,
  vencimento TEXT NOT NULL,
  valor DECIMAL(15,2) NOT NULL DEFAULT 0,
  risco_total DECIMAL(15,2) NOT NULL DEFAULT 0,
  score_whatsapp INTEGER NOT NULL DEFAULT 0,
  telefone TEXT NOT NULL,
  valor_atualizado DECIMAL(15,2) NOT NULL DEFAULT 0,
  valor_atualizado_risco_total DECIMAL(15,2) NOT NULL DEFAULT 0,
  cpf_cnpj_disparo TEXT NOT NULL,
  valor_menos30 DECIMAL(15,2) NOT NULL DEFAULT 0,
  risco_total_menos30 DECIMAL(15,2) NOT NULL DEFAULT 0,
  blocklist TEXT NOT NULL DEFAULT 'não',
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  imported_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar tabela para dados de mensagens processadas
CREATE TABLE public.messages_sent_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id TEXT NOT NULL,
  cliente TEXT NOT NULL,
  cpf_cnpj_disparo TEXT NOT NULL,
  contrato TEXT NOT NULL,
  telefone TEXT NOT NULL,
  score_whatsapp INTEGER NOT NULL DEFAULT 0,
  atraso INTEGER NOT NULL DEFAULT 0,
  valor_atualizado DECIMAL(15,2) NOT NULL DEFAULT 0,
  data_envio TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Enviado',
  status_entrega TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS e criar políticas colaborativas
ALTER TABLE public.imported_data_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages_sent_records ENABLE ROW LEVEL SECURITY;

-- Políticas colaborativas - acesso total para usuários autenticados
CREATE POLICY "Colaborativo total - imported_data_records"
ON public.imported_data_records
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Colaborativo total - messages_sent_records"
ON public.messages_sent_records
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Triggers para atualizar updated_at
CREATE TRIGGER update_imported_data_records_updated_at
BEFORE UPDATE ON public.imported_data_records
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_messages_sent_records_updated_at
BEFORE UPDATE ON public.messages_sent_records
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Confirmar configuração
SELECT 'PERSISTÊNCIA DE DADOS CONFIGURADA: Dados importados serão salvos no Supabase!' AS status;