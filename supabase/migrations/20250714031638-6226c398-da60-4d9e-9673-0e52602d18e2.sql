-- Remover todas as restrições de acesso - permitir visualização global

-- 1. Atualizar políticas para permitir acesso total a todos os usuários autenticados
-- Para manual_indicators
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver manual_indicators" ON public.manual_indicators;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.manual_indicators FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para saved_strategies  
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem gerenciar estratégias" ON public.saved_strategies;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.saved_strategies FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para profiles
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver todos os perfis" ON public.profiles;
DROP POLICY IF EXISTS "Usuários podem inserir seu próprio perfil" ON public.profiles;
DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio perfil" ON public.profiles;
DROP POLICY IF EXISTS "Admins e Super Admins podem ver todos os perfis" ON public.profiles;
DROP POLICY IF EXISTS "Admins e Super Admins podem atualizar todos os perfis" ON public.profiles;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.profiles FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para maiores_valores_data (permitir acesso total)
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver dados de maiores valo" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir dados de maiores" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar dados de maiore" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Admins podem deletar dados de maiores valores" ON public.maiores_valores_data;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.maiores_valores_data FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para maiores_valores_historico
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver histórico de maiores" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir histórico de mai" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar histórico de m" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Admins podem deletar histórico de maiores valores" ON public.maiores_valores_historico;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.maiores_valores_historico FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para maiores_valores_consolidado
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver consolidado de maiore" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir consolidado de ma" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar consolidado de" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Admins podem deletar consolidado de maiores valores" ON public.maiores_valores_consolidado;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.maiores_valores_consolidado FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para user_roles - permitir visualização para todos
DROP POLICY IF EXISTS "Usuários podem ver suas próprias roles" ON public.user_roles;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver roles" ON public.user_roles;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem gerenciar roles" ON public.user_roles;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.user_roles FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para user_permissions
DROP POLICY IF EXISTS "Usuários podem ver suas próprias permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem gerenciar permissões" ON public.user_permissions;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.user_permissions FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Para system_logs - permitir acesso total
DROP POLICY IF EXISTS "Admins e Super Admins podem ver todos os logs" ON public.system_logs;
DROP POLICY IF EXISTS "Usuários podem criar logs de suas ações" ON public.system_logs;
CREATE POLICY "Acesso total para todos os usuários autenticados" 
ON public.system_logs FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);