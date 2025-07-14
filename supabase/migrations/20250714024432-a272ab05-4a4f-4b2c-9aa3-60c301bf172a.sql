-- Remover todas as restrições de acesso desnecessárias

-- Remover políticas restrictivas de user_roles
DROP POLICY IF EXISTS "Admins e Super Admins podem ver todas as roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins e Super Admins podem inserir roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins e Super Admins podem atualizar roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins e Super Admins podem deletar roles" ON public.user_roles;

-- Criar políticas mais permissivas para user_roles
CREATE POLICY "Todos os usuários autenticados podem ver roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Todos os usuários autenticados podem gerenciar roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Remover políticas restrictivas de user_permissions
DROP POLICY IF EXISTS "Admins e Super Admins podem ver todas as permissões específic" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins e Super Admins podem inserir permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins e Super Admins podem atualizar permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins e Super Admins podem deletar permissões específicas" ON public.user_permissions;

-- Criar políticas mais permissivas para user_permissions
CREATE POLICY "Todos os usuários autenticados podem gerenciar permissões"
ON public.user_permissions
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Simplificar funções de verificação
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
RETURNS TABLE (
  total_users BIGINT,
  admin_count BIGINT,
  manager_count BIGINT,
  user_count BIGINT,
  master_count BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM auth.users) as total_users,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'admin') as admin_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'manager') as manager_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'cayena_user') as user_count,
    (SELECT COUNT(DISTINCT user_id) FROM public.user_roles WHERE role = 'master') as master_count;
END;
$$;