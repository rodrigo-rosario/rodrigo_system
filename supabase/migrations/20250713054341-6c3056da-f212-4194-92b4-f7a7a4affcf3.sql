-- Função para buscar todos os usuários com seus perfis e roles (apenas para admins)
CREATE OR REPLACE FUNCTION public.get_all_users_with_roles()
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ,
  roles TEXT[]
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin
  IF NOT public.current_user_has_role('admin') THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem ver todos os usuários';
  END IF;

  RETURN QUERY
  SELECT 
    au.id as user_id,
    au.email::TEXT,
    p.full_name,
    p.avatar_url,
    au.created_at,
    COALESCE(
      ARRAY_AGG(ur.role::TEXT) FILTER (WHERE ur.role IS NOT NULL),
      ARRAY[]::TEXT[]
    ) as roles
  FROM auth.users au
  LEFT JOIN public.profiles p ON au.id = p.user_id
  LEFT JOIN public.user_roles ur ON au.id = ur.user_id
  GROUP BY au.id, au.email, p.full_name, p.avatar_url, au.created_at
  ORDER BY au.created_at DESC;
END;
$$;

-- Função para buscar estatísticas de usuários (apenas para admins)
CREATE OR REPLACE FUNCTION public.get_user_stats()
RETURNS TABLE (
  total_users BIGINT,
  admin_count BIGINT,
  manager_count BIGINT,
  user_count BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin
  IF NOT public.current_user_has_role('admin') THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem ver estatísticas';
  END IF;

  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM auth.users) as total_users,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'admin') as admin_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'manager') as manager_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'user') as user_count;
END;
$$;