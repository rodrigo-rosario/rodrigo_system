-- Adicionar 'master' ao enum app_role
ALTER TYPE public.app_role ADD VALUE 'master';

-- Atualizar função para verificar se usuário é admin ou master
CREATE OR REPLACE FUNCTION public.current_user_has_role(_role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), _role) OR 
         (public.has_role(auth.uid(), 'master') AND _role != 'master')
$$;

-- Função específica para verificar se é master
CREATE OR REPLACE FUNCTION public.current_user_is_master()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), 'master')
$$;

-- Atualizar função get_all_users_with_roles para incluir verificação de master
CREATE OR REPLACE FUNCTION public.get_all_users_with_roles()
RETURNS TABLE(user_id uuid, email text, full_name text, avatar_url text, created_at timestamp with time zone, roles text[])
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin ou master
  IF NOT (public.current_user_has_role('admin') OR public.current_user_is_master()) THEN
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

-- Atualizar função get_user_stats para incluir verificação de master
CREATE OR REPLACE FUNCTION public.get_user_stats()
RETURNS TABLE(total_users bigint, admin_count bigint, manager_count bigint, user_count bigint, master_count bigint)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin ou master
  IF NOT (public.current_user_has_role('admin') OR public.current_user_is_master()) THEN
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

-- Atualizar políticas RLS para incluir master
DROP POLICY IF EXISTS "Admins podem atualizar roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem deletar roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem inserir roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem ver todas as roles" ON public.user_roles;

CREATE POLICY "Admins e Masters podem ver todas as roles"
  ON public.user_roles
  FOR SELECT
  USING (current_user_has_role('admin') OR current_user_is_master());

CREATE POLICY "Admins e Masters podem inserir roles"
  ON public.user_roles
  FOR INSERT
  WITH CHECK (current_user_has_role('admin') OR current_user_is_master());

CREATE POLICY "Admins e Masters podem atualizar roles"
  ON public.user_roles
  FOR UPDATE
  USING (current_user_has_role('admin') OR current_user_is_master());

CREATE POLICY "Admins e Masters podem deletar roles"
  ON public.user_roles
  FOR DELETE
  USING (current_user_has_role('admin') OR current_user_is_master());

-- Atualizar políticas para user_permissions
DROP POLICY IF EXISTS "Admins podem ver todas as permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins podem inserir permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins podem atualizar permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins podem deletar permissões específicas" ON public.user_permissions;

CREATE POLICY "Admins e Masters podem ver todas as permissões específicas"
  ON public.user_permissions
  FOR SELECT
  USING (current_user_has_role('admin') OR current_user_is_master());

CREATE POLICY "Admins e Masters podem inserir permissões específicas"
  ON public.user_permissions
  FOR INSERT
  WITH CHECK (current_user_has_role('admin') OR current_user_is_master());

CREATE POLICY "Admins e Masters podem atualizar permissões específicas"
  ON public.user_permissions
  FOR UPDATE
  USING (current_user_has_role('admin') OR current_user_is_master());

CREATE POLICY "Admins e Masters podem deletar permissões específicas"
  ON public.user_permissions
  FOR DELETE
  USING (current_user_has_role('admin') OR current_user_is_master());