-- Garantir políticas RLS colaborativas universais para TODOS os usuários autenticados
-- Remover qualquer política restritiva e aplicar acesso total

-- ============= MAIORES VALORES =============
-- Tabela maiores_valores_data
DROP POLICY IF EXISTS "Acesso universal maiores valores - data" ON public.maiores_valores_data;
CREATE POLICY "Colaborativo total - maiores_valores_data"
ON public.maiores_valores_data
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Tabela maiores_valores_historico  
DROP POLICY IF EXISTS "Acesso universal maiores valores - historico" ON public.maiores_valores_historico;
CREATE POLICY "Colaborativo total - maiores_valores_historico"
ON public.maiores_valores_historico
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Tabela maiores_valores_consolidado
DROP POLICY IF EXISTS "Acesso universal maiores valores - consolidado" ON public.maiores_valores_consolidado;
CREATE POLICY "Colaborativo total - maiores_valores_consolidado"
ON public.maiores_valores_consolidado
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ============= GESTÃO DE AÇÕES =============
-- Tabela action_campaigns
DROP POLICY IF EXISTS "Acesso universal gestão ações - campaigns" ON public.action_campaigns;
CREATE POLICY "Colaborativo total - action_campaigns"
ON public.action_campaigns
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Tabela action_schedule
DROP POLICY IF EXISTS "Acesso universal gestão ações - schedule" ON public.action_schedule;
CREATE POLICY "Colaborativo total - action_schedule"
ON public.action_schedule
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Tabela action_comments
DROP POLICY IF EXISTS "Acesso universal gestão ações - comments" ON public.action_comments;
CREATE POLICY "Colaborativo total - action_comments"
ON public.action_comments
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ============= INDICADORES MANUAIS =============
-- Tabela manual_indicators
DROP POLICY IF EXISTS "Acesso universal indicadores manuais" ON public.manual_indicators;
CREATE POLICY "Colaborativo total - manual_indicators"
ON public.manual_indicators
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ============= ESTRATÉGIAS SALVAS =============
-- Tabela saved_strategies
DROP POLICY IF EXISTS "Acesso universal estratégias salvas" ON public.saved_strategies;
CREATE POLICY "Colaborativo total - saved_strategies"
ON public.saved_strategies
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ============= VERIFICAR HABILITAÇÃO RLS =============
-- Garantir que RLS esteja habilitado em todas as tabelas
ALTER TABLE public.maiores_valores_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maiores_valores_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maiores_valores_consolidado ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manual_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_strategies ENABLE ROW LEVEL SECURITY;

-- ============= MENSAGEM DE CONFIRMAÇÃO =============
-- Log para confirmar que o ambiente está 100% colaborativo
SELECT 'AMBIENTE COLABORATIVO CONFIGURADO: Todos os dados visíveis para todos os usuários autenticados!' AS status;