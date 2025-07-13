-- Atualizar função get_user_stats para aceitar cayena_user
CREATE OR REPLACE FUNCTION public.get_user_stats()
 RETURNS TABLE(total_users bigint, admin_count bigint, manager_count bigint, user_count bigint, master_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é cayena_user (substitui admin/master)
  IF NOT public.current_user_has_role('cayena_user') THEN
    RAISE EXCEPTION 'Acesso negado: apenas usuários Cayena podem ver estatísticas';
  END IF;

  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM auth.users) as total_users,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'admin') as admin_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'manager') as manager_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'cayena_user') as user_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'master') as master_count;
END;
$$;