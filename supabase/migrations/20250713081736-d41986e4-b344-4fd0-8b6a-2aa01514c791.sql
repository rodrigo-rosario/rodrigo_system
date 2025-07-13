-- Criar tabela para histórico de pareceres
CREATE TABLE public.maiores_valores_historico (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_inclusao DATE NOT NULL,
  cliente TEXT NOT NULL,
  cpf_cnpj TEXT NOT NULL,
  valor_total NUMERIC NOT NULL,
  faixa_atraso TEXT NOT NULL, -- '1-7', '8-14', '15-21', '22-30'
  dias_atraso INTEGER NOT NULL,
  parecer TEXT,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Criar índices para melhor performance
CREATE INDEX idx_maiores_valores_historico_data_inclusao ON public.maiores_valores_historico(data_inclusao);
CREATE INDEX idx_maiores_valores_historico_cliente ON public.maiores_valores_historico(cliente);
CREATE INDEX idx_maiores_valores_historico_cpf_cnpj ON public.maiores_valores_historico(cpf_cnpj);
CREATE INDEX idx_maiores_valores_historico_faixa_atraso ON public.maiores_valores_historico(faixa_atraso);

-- Habilitar RLS
ALTER TABLE public.maiores_valores_historico ENABLE ROW LEVEL SECURITY;

-- Criar políticas de acesso
CREATE POLICY "Usuários autenticados podem ver histórico de maiores valores" 
ON public.maiores_valores_historico 
FOR SELECT 
USING (true);

CREATE POLICY "Usuários autenticados podem inserir histórico de maiores valores" 
ON public.maiores_valores_historico 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Usuários autenticados podem atualizar histórico de maiores valores" 
ON public.maiores_valores_historico 
FOR UPDATE 
USING (true);

CREATE POLICY "Admins podem deletar histórico de maiores valores" 
ON public.maiores_valores_historico 
FOR DELETE 
USING (current_user_has_role('admin'::app_role) OR current_user_has_role('master'::app_role));

-- Criar trigger para atualizar updated_at
CREATE TRIGGER update_maiores_valores_historico_updated_at
  BEFORE UPDATE ON public.maiores_valores_historico
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela para dados consolidados (resumo por faixas)
CREATE TABLE public.maiores_valores_consolidado (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_referencia DATE NOT NULL,
  descricao TEXT NOT NULL,
  faixa_1_7 NUMERIC DEFAULT 0,
  faixa_8_14 NUMERIC DEFAULT 0,
  faixa_15_21 NUMERIC DEFAULT 0,
  faixa_22_30 NUMERIC DEFAULT 0,
  total_geral NUMERIC DEFAULT 0,
  percentual_total NUMERIC DEFAULT 0,
  quantidade_clientes INTEGER DEFAULT 0,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Criar índice para melhor performance
CREATE INDEX idx_maiores_valores_consolidado_data_referencia ON public.maiores_valores_consolidado(data_referencia);

-- Habilitar RLS
ALTER TABLE public.maiores_valores_consolidado ENABLE ROW LEVEL SECURITY;

-- Criar políticas de acesso
CREATE POLICY "Usuários autenticados podem ver consolidado de maiores valores" 
ON public.maiores_valores_consolidado 
FOR SELECT 
USING (true);

CREATE POLICY "Usuários autenticados podem inserir consolidado de maiores valores" 
ON public.maiores_valores_consolidado 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Usuários autenticados podem atualizar consolidado de maiores valores" 
ON public.maiores_valores_consolidado 
FOR UPDATE 
USING (true);

CREATE POLICY "Admins podem deletar consolidado de maiores valores" 
ON public.maiores_valores_consolidado 
FOR DELETE 
USING (current_user_has_role('admin'::app_role) OR current_user_has_role('master'::app_role));

-- Criar trigger para atualizar updated_at
CREATE TRIGGER update_maiores_valores_consolidado_updated_at
  BEFORE UPDATE ON public.maiores_valores_consolidado
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();