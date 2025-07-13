-- Atualizar políticas RLS para permitir apenas admin e master acessarem gestão de acessos
DROP POLICY IF EXISTS "Usuários podem ver suas próprias roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem ver todas as roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem inserir roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem atualizar roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem deletar roles" ON public.user_roles;

-- Recriar políticas mais restritivas para gestão de acessos
CREATE POLICY "Super admins e admins podem ver todas as roles" 
ON public.user_roles 
FOR SELECT 
USING (public.current_user_has_role('admin') OR public.current_user_has_role('master'));

CREATE POLICY "Usuários podem ver suas próprias roles" 
ON public.user_roles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Super admins podem inserir qualquer role" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (public.current_user_has_role('master'));

CREATE POLICY "Admins podem inserir roles exceto master" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (public.current_user_has_role('admin') AND NEW.role != 'master');

CREATE POLICY "Super admins podem atualizar qualquer role" 
ON public.user_roles 
FOR UPDATE 
USING (public.current_user_has_role('master'));

CREATE POLICY "Admins podem atualizar roles exceto master" 
ON public.user_roles 
FOR UPDATE 
USING (public.current_user_has_role('admin') AND OLD.role != 'master' AND NEW.role != 'master');

CREATE POLICY "Super admins podem deletar qualquer role" 
ON public.user_roles 
FOR DELETE 
USING (public.current_user_has_role('master'));

CREATE POLICY "Admins podem deletar roles exceto master" 
ON public.user_roles 
FOR DELETE 
USING (public.current_user_has_role('admin') AND OLD.role != 'master');