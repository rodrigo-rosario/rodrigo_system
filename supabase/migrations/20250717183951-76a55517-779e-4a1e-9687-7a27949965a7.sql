-- Criar tabela para histórico de importações
CREATE TABLE public.banco_importacoes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_importacao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  nome_arquivo TEXT NOT NULL,
  operador TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Importado' CHECK (status IN ('Importado', 'Estornado')),
  registros JSONB NOT NULL DEFAULT '[]'::jsonb,
  observacao_estorno TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.banco_importacoes ENABLE ROW LEVEL SECURITY;

-- Create policy for collaborative access
CREATE POLICY "Colaborativo total - banco_importacoes" 
ON public.banco_importacoes 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Add trigger for updated_at
CREATE TRIGGER update_banco_importacoes_updated_at
BEFORE UPDATE ON public.banco_importacoes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();