-- Remover todas as políticas restritivas e garantir acesso total aos dados importados
-- para todos os usuários autenticados

-- Maiores Valores Data - remover políticas antigas e criar nova política universal
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver dados de maiores valores" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir dados de maiores valores" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar dados de maiores valores" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar maiores_valores_d" ON public.maiores_valores_data;

CREATE POLICY "Acesso universal aos dados importados"
ON public.maiores_valores_data
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Manual Indicators - garantir acesso universal
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Acesso total irrestrito - manual_indicators" ON public.manual_indicators;

CREATE POLICY "Acesso universal aos indicadores manuais"
ON public.manual_indicators
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Saved Strategies - garantir acesso universal
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar saved_strategies" ON public.saved_strategies;
DROP POLICY IF EXISTS "Acesso total irrestrito - saved_strategies" ON public.saved_strategies;

CREATE POLICY "Acesso universal às estratégias salvas"
ON public.saved_strategies
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Verificar se RLS está habilitado (necessário para as políticas funcionarem)
ALTER TABLE public.maiores_valores_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manual_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_strategies ENABLE ROW LEVEL SECURITY;