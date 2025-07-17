-- Atualizar a tabela telefones_substituidos para incluir as colunas solicitadas no PRD
ALTER TABLE public.telefones_substituidos 
ADD COLUMN IF NOT EXISTS tipo text DEFAULT 'móvel',
ADD COLUMN IF NOT EXISTS observacao text,
ADD COLUMN IF NOT EXISTS status text DEFAULT 'ativo',
ADD COLUMN IF NOT EXISTS retorno_ura text,
ADD COLUMN IF NOT EXISTS whatsapp integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS autorizado integer DEFAULT 1;

-- Atualizar registros existentes para garantir compatibilidade
UPDATE public.telefones_substituidos 
SET 
  tipo = COALESCE(tipo, 'móvel'),
  status = COALESCE(status, 'ativo'),
  whatsapp = COALESCE(whatsapp, 1),
  autorizado = COALESCE(autorizado, 1)
WHERE tipo IS NULL OR status IS NULL OR whatsapp IS NULL OR autorizado IS NULL;