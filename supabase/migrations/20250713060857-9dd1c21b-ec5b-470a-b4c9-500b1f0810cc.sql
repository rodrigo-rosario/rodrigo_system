-- Remover funções antigas
DROP FUNCTION IF EXISTS public.has_role(uuid, app_role);
DROP FUNCTION IF EXISTS public.current_user_has_role(app_role);
DROP FUNCTION IF EXISTS public.current_user_is_master();
DROP FUNCTION IF EXISTS public.get_all_users_with_roles();
DROP FUNCTION IF EXISTS public.get_user_stats();

-- Remover tipo antigo  
DROP TYPE IF EXISTS public.app_role CASCADE;

-- Renomear tipo novo para app_role
ALTER TYPE public.user_level RENAME TO app_role;

-- Recriar funções com novos tipos
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.current_user_has_role(_role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), _role) OR 
         (public.has_role(auth.uid(), 'super_admin') AND _role != 'super_admin')
$$;

CREATE OR REPLACE FUNCTION public.current_user_is_super_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), 'super_admin')
$$;