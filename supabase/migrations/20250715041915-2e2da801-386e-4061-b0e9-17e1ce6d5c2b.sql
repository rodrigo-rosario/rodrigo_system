-- Adicionar campos de preferência de presentes na tabela pessoas
ALTER TABLE public.pessoas 
ADD COLUMN preferencias_presentes TEXT[],
ADD COLUMN tamanho_parte_cima TEXT,
ADD COLUMN tamanho_parte_baixo TEXT,
ADD COLUMN numero_calcado TEXT;