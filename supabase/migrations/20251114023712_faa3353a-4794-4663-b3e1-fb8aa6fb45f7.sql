-- Ajustar saldo de férias do Paulo Brenner para 30 dias
UPDATE public.pessoas 
SET 
  saldo_ferias = 30,
  updated_at = now()
WHERE id = 'eecae324-1121-475f-9596-15db87932fa4';

-- Registrar o ajuste no histórico
INSERT INTO public.ferias_historico (
  pessoa_id,
  data_inicio,
  data_fim,
  total_dias,
  tipo,
  observacoes,
  created_by
)
SELECT
  'eecae324-1121-475f-9596-15db87932fa4',
  CURRENT_DATE,
  CURRENT_DATE,
  30 - 33, -- Diferença (será negativo pois estamos reduzindo)
  'ajuste_debito',
  'Ajuste manual do saldo para 30 dias',
  user_id
FROM public.pessoas
WHERE id = 'eecae324-1121-475f-9596-15db87932fa4'
LIMIT 1;