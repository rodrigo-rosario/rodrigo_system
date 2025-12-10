-- Adicionar coluna titulo na tabela material_apoio
ALTER TABLE public.material_apoio
ADD COLUMN IF NOT EXISTS titulo TEXT;