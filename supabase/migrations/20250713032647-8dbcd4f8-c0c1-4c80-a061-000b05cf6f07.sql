-- Criar tabela para estratégias salvas
CREATE TABLE public.saved_strategies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  selected_filters TEXT[] NOT NULL DEFAULT '{}',
  filter_values JSONB DEFAULT '{}',
  valor_minimo TEXT,
  valor_maximo TEXT,
  atraso_minimo TEXT,
  atraso_maximo TEXT,
  apenas_com_whatsapp BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.saved_strategies ENABLE ROW LEVEL SECURITY;

-- Criar políticas para acesso público (sem autenticação)
CREATE POLICY "Permitir visualizar estratégias" 
ON public.saved_strategies 
FOR SELECT 
USING (true);

CREATE POLICY "Permitir criar estratégias" 
ON public.saved_strategies 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Permitir atualizar estratégias" 
ON public.saved_strategies 
FOR UPDATE 
USING (true);

CREATE POLICY "Permitir deletar estratégias" 
ON public.saved_strategies 
FOR DELETE 
USING (true);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_saved_strategies_updated_at
BEFORE UPDATE ON public.saved_strategies
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();