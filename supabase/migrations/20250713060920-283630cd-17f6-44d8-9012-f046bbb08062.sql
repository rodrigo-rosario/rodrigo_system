-- Verificar dados na tabela
SELECT role, user_level FROM public.user_roles LIMIT 5;

-- Remover coluna user_level duplicada se ela existir e estiver vazia
UPDATE public.user_roles SET role = user_level WHERE role IS NULL;
ALTER TABLE public.user_roles DROP COLUMN IF EXISTS user_level;

-- Recriar funções com coluna correta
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