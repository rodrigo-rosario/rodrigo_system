-- Recriar função get_user_stats com novos nomes
CREATE OR REPLACE FUNCTION public.get_user_stats()
RETURNS TABLE(total_users bigint, admin_count bigint, manager_count bigint, user_count bigint, master_count bigint)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin ou master (super admin)
  IF NOT (public.current_user_has_role('admin') OR public.current_user_has_role('master')) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem ver estatísticas';
  END IF;

  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM auth.users) as total_users,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'admin') as admin_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'manager') as manager_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'user') as user_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'master') as master_count;
END;
$$;

-- Recriar todas as políticas RLS
CREATE POLICY "Admins e Super Admins podem ver todas as roles"
  ON public.user_roles
  FOR SELECT
  USING (current_user_has_role('admin') OR current_user_has_role('master'));

CREATE POLICY "Admins e Super Admins podem inserir roles"
  ON public.user_roles
  FOR INSERT
  WITH CHECK (current_user_has_role('admin') OR current_user_has_role('master'));

CREATE POLICY "Admins e Super Admins podem atualizar roles"
  ON public.user_roles
  FOR UPDATE
  USING (current_user_has_role('admin') OR current_user_has_role('master'));

CREATE POLICY "Admins e Super Admins podem deletar roles"
  ON public.user_roles
  FOR DELETE
  USING (current_user_has_role('admin') OR current_user_has_role('master'));