-- Criar tabela para telefones substituídos
CREATE TABLE public.telefones_substituidos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cpf_cnpj TEXT NOT NULL,
  telefone_original TEXT NOT NULL,
  telefone_substituido TEXT NOT NULL,
  data_troca TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  usuario_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(cpf_cnpj) -- Garantir apenas uma substituição por CPF/CNPJ
);

-- Criar tabela para block list manual
CREATE TABLE public.blocklist_manual (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  telefone TEXT NOT NULL UNIQUE,
  cpf_cnpj_opcional TEXT,
  motivo TEXT,
  data_inclusao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  usuario_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.telefones_substituidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocklist_manual ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para telefones_substituidos
CREATE POLICY "Colaborativo total - telefones_substituidos" 
ON public.telefones_substituidos 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Políticas RLS para blocklist_manual
CREATE POLICY "Colaborativo total - blocklist_manual" 
ON public.blocklist_manual 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Trigger para updated_at
CREATE TRIGGER update_telefones_substituidos_updated_at
BEFORE UPDATE ON public.telefones_substituidos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_blocklist_manual_updated_at
BEFORE UPDATE ON public.blocklist_manual
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para performance
CREATE INDEX idx_telefones_substituidos_cpf_cnpj ON public.telefones_substituidos(cpf_cnpj);
CREATE INDEX idx_blocklist_manual_telefone ON public.blocklist_manual(telefone);