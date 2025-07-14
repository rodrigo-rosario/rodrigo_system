-- Criar tabelas para o módulo Gestão de Pessoas

-- Tabela principal de pessoas
CREATE TABLE public.pessoas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  nome_completo TEXT NOT NULL,
  cargo TEXT,
  data_inicio_cayena DATE,
  data_nascimento DATE,
  telefone_1 TEXT,
  telefone_2 TEXT,
  email_1 TEXT,
  email_2 TEXT,
  emergencia_1_nome TEXT,
  emergencia_1_parentesco TEXT,
  emergencia_1_telefone TEXT,
  emergencia_2_nome TEXT,
  emergencia_2_parentesco TEXT,
  emergencia_2_telefone TEXT,
  emergencia_3_nome TEXT,
  emergencia_3_parentesco TEXT,
  emergencia_3_telefone TEXT,
  endereco_completo TEXT,
  foto_url TEXT,
  saldo_ferias INTEGER DEFAULT 30,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Tabela de histórico de férias (entradas e saídas aprovadas)
CREATE TABLE public.ferias_historico (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  total_dias INTEGER NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'ferias', -- 'ferias', 'adicional', etc
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Tabela de solicitações de férias
CREATE TABLE public.ferias_solicitacoes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  total_dias INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'em_analise', -- 'em_analise', 'aprovado', 'reprovado'
  motivo_reprovacao TEXT,
  observacoes TEXT,
  aprovado_por UUID REFERENCES auth.users(id),
  aprovado_em TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Tabela de controle de day off
CREATE TABLE public.dayoff (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  data_trabalhada DATE NOT NULL,
  nome_feriado TEXT NOT NULL,
  compensado BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Índices para performance
CREATE INDEX idx_pessoas_user_id ON public.pessoas(user_id);
CREATE INDEX idx_ferias_historico_pessoa_id ON public.ferias_historico(pessoa_id);
CREATE INDEX idx_ferias_solicitacoes_pessoa_id ON public.ferias_solicitacoes(pessoa_id);
CREATE INDEX idx_ferias_solicitacoes_status ON public.ferias_solicitacoes(status);
CREATE INDEX idx_dayoff_pessoa_id ON public.dayoff(pessoa_id);

-- Habilitar RLS nas tabelas
ALTER TABLE public.pessoas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ferias_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ferias_solicitacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dayoff ENABLE ROW LEVEL SECURITY;

-- Políticas RLS - Apenas usuários @cayena.com podem acessar
CREATE POLICY "Apenas usuários Cayena podem acessar pessoas" 
ON public.pessoas 
FOR ALL 
USING (public.current_user_has_role('cayena_user'));

CREATE POLICY "Apenas usuários Cayena podem acessar ferias_historico" 
ON public.ferias_historico 
FOR ALL 
USING (public.current_user_has_role('cayena_user'));

CREATE POLICY "Apenas usuários Cayena podem acessar ferias_solicitacoes" 
ON public.ferias_solicitacoes 
FOR ALL 
USING (public.current_user_has_role('cayena_user'));

CREATE POLICY "Apenas usuários Cayena podem acessar dayoff" 
ON public.dayoff 
FOR ALL 
USING (public.current_user_has_role('cayena_user'));

-- Triggers para updated_at
CREATE TRIGGER update_pessoas_updated_at
  BEFORE UPDATE ON public.pessoas
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ferias_historico_updated_at
  BEFORE UPDATE ON public.ferias_historico
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ferias_solicitacoes_updated_at
  BEFORE UPDATE ON public.ferias_solicitacoes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_dayoff_updated_at
  BEFORE UPDATE ON public.dayoff
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Função para verificar se o usuário pode aprovar férias (apenas jessica@cayena.com)
CREATE OR REPLACE FUNCTION public.can_approve_ferias()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users
    WHERE id = auth.uid()
    AND email = 'jessica@cayena.com'
  )
$$;

-- Função para calcular a idade
CREATE OR REPLACE FUNCTION public.calcular_idade(data_nascimento DATE)
RETURNS INTEGER
LANGUAGE SQL
STABLE
AS $$
  SELECT EXTRACT(YEAR FROM AGE(data_nascimento))::INTEGER
$$;

-- Função para atualizar saldo de férias após aprovação
CREATE OR REPLACE FUNCTION public.atualizar_saldo_ferias()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Se a solicitação foi aprovada e não estava aprovada antes
  IF NEW.status = 'aprovado' AND (OLD.status IS NULL OR OLD.status != 'aprovado') THEN
    -- Reduzir o saldo de férias da pessoa
    UPDATE public.pessoas 
    SET saldo_ferias = saldo_ferias - NEW.total_dias
    WHERE id = NEW.pessoa_id;
    
    -- Adicionar entrada no histórico
    INSERT INTO public.ferias_historico (
      pessoa_id, 
      data_inicio, 
      data_fim, 
      total_dias, 
      observacoes,
      created_by
    ) VALUES (
      NEW.pessoa_id,
      NEW.data_inicio,
      NEW.data_fim,
      NEW.total_dias,
      'Férias aprovadas - Solicitação ID: ' || NEW.id,
      NEW.aprovado_por
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger para atualizar saldo quando férias são aprovadas
CREATE TRIGGER trigger_atualizar_saldo_ferias
  AFTER UPDATE ON public.ferias_solicitacoes
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_saldo_ferias();