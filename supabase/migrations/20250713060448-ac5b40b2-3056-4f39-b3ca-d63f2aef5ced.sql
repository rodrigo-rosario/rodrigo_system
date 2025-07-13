-- Recriar funções com novo enum
DROP FUNCTION IF EXISTS public.has_role(uuid, app_role);
DROP FUNCTION IF EXISTS public.current_user_has_role(app_role);
DROP FUNCTION IF EXISTS public.current_user_is_master();

-- Função para verificar se usuário tem role específico
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role user_level)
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

-- Função para verificar se usuário atual tem role específico (com hierarquia)
CREATE OR REPLACE FUNCTION public.current_user_has_role(_role user_level)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), _role) OR 
         (public.has_role(auth.uid(), 'super_admin') AND _role != 'super_admin')
$$;

-- Função específica para verificar se é super admin
CREATE OR REPLACE FUNCTION public.current_user_is_super_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), 'super_admin')
$$;