-- Reiniciar saldo de férias do Paulo Brenner para 30 dias sem registro no histórico
UPDATE public.pessoas 
SET 
  saldo_ferias = 30,
  updated_at = now()
WHERE id = 'eecae324-1121-475f-9596-15db87932fa4';