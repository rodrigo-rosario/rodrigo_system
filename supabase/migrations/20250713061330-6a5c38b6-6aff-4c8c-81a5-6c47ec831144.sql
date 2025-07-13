-- Atualizar função current_user_has_role para hierarquia correta
CREATE OR REPLACE FUNCTION public.current_user_has_role(_role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), _role) OR 
         (public.has_role(auth.uid(), 'master') AND _role != 'master')
$$;

-- Atualizar função get_all_users_with_roles para usar master ao invés de current_user_is_super_admin
CREATE OR REPLACE FUNCTION public.get_all_users_with_roles()
RETURNS TABLE(user_id uuid, email text, full_name text, avatar_url text, created_at timestamp with time zone, roles text[])
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin ou master (super admin)
  IF NOT (public.current_user_has_role('admin') OR public.current_user_has_role('master')) THEN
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