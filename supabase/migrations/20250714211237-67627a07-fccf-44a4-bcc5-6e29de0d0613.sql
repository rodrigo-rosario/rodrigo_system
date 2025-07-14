-- Criar tabela para templates de mensagem
CREATE TABLE public.message_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  dias_atraso_minimo INTEGER NOT NULL DEFAULT 0,
  dias_atraso_maximo INTEGER NOT NULL DEFAULT 999,
  mensagem TEXT NOT NULL,
  possui_imagem BOOLEAN NOT NULL DEFAULT false,
  imagem_url TEXT,
  link_url TEXT,
  botoes JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID
);

-- Habilitar RLS
ALTER TABLE public.message_templates ENABLE ROW LEVEL SECURITY;

-- Criar políticas para acesso colaborativo (todos podem ver, criar, editar e deletar)
CREATE POLICY "Colaborativo total - message_templates" 
ON public.message_templates 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_message_templates_updated_at
BEFORE UPDATE ON public.message_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();