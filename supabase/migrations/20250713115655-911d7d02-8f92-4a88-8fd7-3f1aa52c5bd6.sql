-- Atualizar função get_all_users_with_roles para aceitar cayena_user
CREATE OR REPLACE FUNCTION public.get_all_users_with_roles()
 RETURNS TABLE(user_id uuid, email text, full_name text, avatar_url text, created_at timestamp with time zone, roles text[])
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é cayena_user (substitui admin/master)
  IF NOT public.current_user_has_role('cayena_user') THEN
    RAISE EXCEPTION 'Acesso negado: apenas usuários Cayena podem ver todos os usuários';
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