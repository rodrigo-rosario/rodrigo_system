-- Criar tabelas para o módulo de ações/planejamento

-- Tabela para armazenar campanhas criadas
CREATE TABLE public.action_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#3b82f6',
  delay_min INTEGER,
  delay_max INTEGER,
  value_min NUMERIC,
  value_max NUMERIC,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para armazenar ações agendadas por dia
CREATE TABLE public.action_schedule (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  tag_type TEXT NOT NULL CHECK (tag_type IN ('delay', 'campaign')),
  tag_id TEXT NOT NULL, -- ID da tag (d1-7, d8-30, etc. ou ID da campanha)
  tag_label TEXT NOT NULL,
  tag_color TEXT NOT NULL,
  campaign_id UUID REFERENCES public.action_campaigns(id),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para armazenar comentários por dia
CREATE TABLE public.action_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  content TEXT NOT NULL,
  author_id UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.action_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_comments ENABLE ROW LEVEL SECURITY;

-- Políticas RLS - acesso total para usuários autenticados
CREATE POLICY "Todos os usuários autenticados podem acessar action_campaigns"
  ON public.action_campaigns
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Todos os usuários autenticados podem acessar action_schedule"
  ON public.action_schedule
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Todos os usuários autenticados podem acessar action_comments"
  ON public.action_comments
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Triggers para updated_at
CREATE TRIGGER update_action_campaigns_updated_at
  BEFORE UPDATE ON public.action_campaigns
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_action_comments_updated_at
  BEFORE UPDATE ON public.action_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para performance
CREATE INDEX idx_action_schedule_date ON public.action_schedule(date);
CREATE INDEX idx_action_comments_date ON public.action_comments(date);
CREATE INDEX idx_action_schedule_created_by ON public.action_schedule(created_by);
CREATE INDEX idx_action_comments_author_id ON public.action_comments(author_id);