-- Atualizar políticas RLS para garantir que todos os usuários vejam os mesmos dados
-- Remover políticas restritivas e criar políticas que permitem acesso total

-- Maiores Valores Data - acesso total para usuários autenticados
DROP POLICY IF EXISTS "Acesso completo para todos" ON public.maiores_valores_data;
CREATE POLICY "Todos os usuários autenticados podem acessar maiores_valores_data"
  ON public.maiores_valores_data
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Maiores Valores Consolidado - acesso total para usuários autenticados  
DROP POLICY IF EXISTS "Acesso total irrestrito - maiores_valores_consolidado" ON public.maiores_valores_consolidado;
CREATE POLICY "Todos os usuários autenticados podem acessar maiores_valores_consolidado"
  ON public.maiores_valores_consolidado
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Maiores Valores Histórico - acesso total para usuários autenticados
DROP POLICY IF EXISTS "Acesso total irrestrito - maiores_valores_historico" ON public.maiores_valores_historico;
CREATE POLICY "Todos os usuários autenticados podem acessar maiores_valores_historico"
  ON public.maiores_valores_historico
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Manual Indicators - acesso total para usuários autenticados
DROP POLICY IF EXISTS "Acesso total irrestrito - manual_indicators" ON public.manual_indicators;
CREATE POLICY "Todos os usuários autenticados podem acessar manual_indicators"
  ON public.manual_indicators
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Saved Strategies - acesso total para usuários autenticados
DROP POLICY IF EXISTS "Acesso total irrestrito - saved_strategies" ON public.saved_strategies;
CREATE POLICY "Todos os usuários autenticados podem acessar saved_strategies"
  ON public.saved_strategies
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- System Logs - manter acesso total para todos autenticados (já está correto)
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.system_logs;
CREATE POLICY "Todos os usuários autenticados podem acessar system_logs"
  ON public.system_logs
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- User Permissions - manter acesso total para todos autenticados (já está correto)
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.user_permissions;
CREATE POLICY "Todos os usuários autenticados podem acessar user_permissions"
  ON public.user_permissions
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- User Roles - manter acesso total para todos autenticados (já está correto)
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.user_roles;
CREATE POLICY "Todos os usuários autenticados podem acessar user_roles"
  ON public.user_roles
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);