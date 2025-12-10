-- Criar tabela de projetos
CREATE TABLE public.projetos_gestao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mes TEXT NOT NULL,
  ano TEXT NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT NOT NULL,
  pessoas JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array de IDs das pessoas
  areas_externas TEXT,
  prazo TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Não iniciado', 'Em andamento', 'Finalizado')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Habilitar RLS
ALTER TABLE public.projetos_gestao ENABLE ROW LEVEL SECURITY;

-- Política para acesso total (colaborativo)
CREATE POLICY "Colaborativo total - projetos_gestao"
  ON public.projetos_gestao
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_projetos_gestao_updated_at
  BEFORE UPDATE ON public.projetos_gestao
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para melhor performance
CREATE INDEX idx_projetos_gestao_prazo ON public.projetos_gestao(prazo);
CREATE INDEX idx_projetos_gestao_status ON public.projetos_gestao(status);
CREATE INDEX idx_projetos_gestao_mes_ano ON public.projetos_gestao(mes, ano);