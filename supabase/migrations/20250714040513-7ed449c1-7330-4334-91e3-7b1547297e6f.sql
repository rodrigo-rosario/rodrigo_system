-- CORREÇÃO COMPLETA DE VISUALIZAÇÃO COMPARTILHADA
-- Remover todas as políticas restritivas e criar políticas totalmente abertas

-- 1. MANUAL_INDICATORS: Remover todas as políticas existentes
DROP POLICY IF EXISTS "Acesso completo para todos - manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Enable all operations for manual_indicators" ON public.manual_indicators;

-- Criar política única e totalmente irrestrita para manual_indicators
CREATE POLICY "Acesso total irrestrito - manual_indicators"
ON public.manual_indicators
FOR ALL
USING (true)
WITH CHECK (true);

-- 2. SAVED_STRATEGIES: Remover todas as políticas existentes
DROP POLICY IF EXISTS "Acesso completo para todos - saved_strategies" ON public.saved_strategies;
DROP POLICY IF EXISTS "Permitir visualizar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Permitir criar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Permitir atualizar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Permitir deletar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Admins podem deletar estratégias" ON public.saved_strategies;

-- Criar política única e totalmente irrestrita para saved_strategies
CREATE POLICY "Acesso total irrestrito - saved_strategies"
ON public.saved_strategies
FOR ALL
USING (true)
WITH CHECK (true);

-- 3. MAIORES_VALORES_HISTORICO: Limpar políticas duplicadas
DROP POLICY IF EXISTS "Leitura pública para maiores_valores_historico" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Escrita apenas para usuários autenticados - historico" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver histórico de maiores valores" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir histórico de maiores valores" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar histórico de maiores valores" ON public.maiores_valores_historico;

-- Criar política única e totalmente irrestrita para maiores_valores_historico
CREATE POLICY "Acesso total irrestrito - maiores_valores_historico"
ON public.maiores_valores_historico
FOR ALL
USING (true)
WITH CHECK (true);

-- 4. MAIORES_VALORES_CONSOLIDADO: Limpar políticas duplicadas
DROP POLICY IF EXISTS "Leitura pública para maiores_valores_consolidado" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Escrita apenas para usuários autenticados - consolidado" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar consolidado de maiores valores" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir consolidado de maiores valores" ON public.maiores_valores_consolidado;

-- Criar política única e totalmente irrestrita para maiores_valores_consolidado
CREATE POLICY "Acesso total irrestrito - maiores_valores_consolidado"
ON public.maiores_valores_consolidado
FOR ALL
USING (true)
WITH CHECK (true);

-- 5. Garantir que RLS está habilitado mas com políticas totalmente abertas
ALTER TABLE public.manual_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_strategies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maiores_valores_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maiores_valores_consolidado ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maiores_valores_data ENABLE ROW LEVEL SECURITY;

-- 6. Verificação final: criar views para testar acesso
CREATE OR REPLACE VIEW public.test_data_visibility AS
SELECT 
  'manual_indicators' as table_name,
  count(*) as total_records
FROM public.manual_indicators
UNION ALL
SELECT 
  'saved_strategies' as table_name,
  count(*) as total_records
FROM public.saved_strategies
UNION ALL
SELECT 
  'maiores_valores_data' as table_name,
  count(*) as total_records
FROM public.maiores_valores_data
UNION ALL
SELECT 
  'maiores_valores_historico' as table_name,
  count(*) as total_records
FROM public.maiores_valores_historico
UNION ALL
SELECT 
  'maiores_valores_consolidado' as table_name,
  count(*) as total_records
FROM public.maiores_valores_consolidado;