-- Adicionar campo risco_total na tabela maiores_valores_data
ALTER TABLE public.maiores_valores_data 
ADD COLUMN risco_total NUMERIC DEFAULT 0;

-- Atualizar registros existentes: usar o valor como risco_total por enquanto
UPDATE public.maiores_valores_data 
SET risco_total = valor;