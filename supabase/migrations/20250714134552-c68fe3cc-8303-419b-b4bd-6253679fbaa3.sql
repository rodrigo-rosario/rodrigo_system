-- RESETAR TODOS OS NÍVEIS DE ACESSO
-- Garantir que TODOS os usuários tenham acesso completo aos módulos

-- 1. Atribuir permissões universais de maiores valores para todos os usuários (com cast correto)
INSERT INTO public.user_permissions (user_id, permission, granted_by)
SELECT DISTINCT au.id, 'maiores_valores_acesso'::system_permission, au.id
FROM auth.users au
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_permissions up 
  WHERE up.user_id = au.id AND up.permission = 'maiores_valores_acesso'::system_permission
);

INSERT INTO public.user_permissions (user_id, permission, granted_by)
SELECT DISTINCT au.id, 'maiores_valores_gestao'::system_permission, au.id
FROM auth.users au
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_permissions up 
  WHERE up.user_id = au.id AND up.permission = 'maiores_valores_gestao'::system_permission
);

-- 2. Atualizar todas as políticas RLS para acesso universal (qualquer usuário autenticado)

-- Gestão de Ações - Acesso total
DROP POLICY IF EXISTS "Leitura global" ON public.action_campaigns;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar action_campaigns" ON public.action_campaigns;
CREATE POLICY "Acesso universal gestão ações - campaigns"
ON public.action_campaigns
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Leitura global" ON public.action_schedule;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar action_schedule" ON public.action_schedule;
CREATE POLICY "Acesso universal gestão ações - schedule"
ON public.action_schedule
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Leitura global" ON public.action_comments;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar action_comments" ON public.action_comments;
CREATE POLICY "Acesso universal gestão ações - comments"
ON public.action_comments
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Maiores Valores - Acesso total
DROP POLICY IF EXISTS "Leitura global" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Acesso universal aos dados importados" ON public.maiores_valores_data;
CREATE POLICY "Acesso universal maiores valores - data"
ON public.maiores_valores_data
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Leitura global" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar maiores_valores_c" ON public.maiores_valores_consolidado;
CREATE POLICY "Acesso universal maiores valores - consolidado"
ON public.maiores_valores_consolidado
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Leitura global" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar maiores_valores_h" ON public.maiores_valores_historico;
CREATE POLICY "Acesso universal maiores valores - historico"
ON public.maiores_valores_historico
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Indicadores manuais - Acesso total
DROP POLICY IF EXISTS "Leitura global" ON public.manual_indicators;
DROP POLICY IF EXISTS "Acesso universal aos indicadores manuais" ON public.manual_indicators;
CREATE POLICY "Acesso universal indicadores manuais"
ON public.manual_indicators
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Estratégias salvas - Acesso total
DROP POLICY IF EXISTS "Acesso universal às estratégias salvas" ON public.saved_strategies;
CREATE POLICY "Acesso universal estratégias salvas"
ON public.saved_strategies
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);