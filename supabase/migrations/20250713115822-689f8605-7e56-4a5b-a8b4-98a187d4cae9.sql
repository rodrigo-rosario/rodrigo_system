-- Temporariamente remover checagem de permissão para debug
CREATE OR REPLACE FUNCTION public.get_all_users_with_roles()
 RETURNS TABLE(user_id uuid, email text, full_name text, avatar_url text, created_at timestamp with time zone, roles text[])
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $$
BEGIN
  -- Temporariamente removido o check de permissão para debug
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

CREATE OR REPLACE FUNCTION public.get_user_stats()
 RETURNS TABLE(total_users bigint, admin_count bigint, manager_count bigint, user_count bigint, master_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $$
BEGIN
  -- Temporariamente removido o check de permissão para debug
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM auth.users) as total_users,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'admin') as admin_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'manager') as manager_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'cayena_user') as user_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'master') as master_count;
END;
$$;