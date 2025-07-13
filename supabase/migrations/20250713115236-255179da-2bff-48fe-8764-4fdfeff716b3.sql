-- Adicionar novo valor 'cayena_user' ao enum app_role
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'cayena_user';

-- Migrar todos os usuários existentes para 'cayena_user'
UPDATE user_roles SET role = 'cayena_user' WHERE role IN ('admin', 'master', 'manager', 'user');

-- Criar função para verificar se usuário é Cayena
CREATE OR REPLACE FUNCTION public.current_user_is_cayena()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), 'cayena_user')
$$;