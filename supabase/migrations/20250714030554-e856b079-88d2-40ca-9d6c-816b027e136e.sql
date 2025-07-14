-- Correção completa para garantir que todos os usuários tenham roles básicas

-- 1. Corrigir usuários existentes que não têm a role 'user'
INSERT INTO public.user_roles (user_id, role, assigned_by)
SELECT 
  au.id as user_id,
  'user'::app_role as role,
  au.id as assigned_by
FROM auth.users au
LEFT JOIN public.user_roles ur ON au.id = ur.user_id AND ur.role = 'user'
WHERE ur.user_id IS NULL
ON CONFLICT (user_id, role) DO NOTHING;

-- 2. Atualizar a função de atribuição automática de roles para novos usuários
CREATE OR REPLACE FUNCTION public.assign_default_role_to_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Atribuir role 'user' básica para cada novo usuário (obrigatória)
  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (NEW.id, 'user', NEW.id)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  -- Se for email @cayena.com, também atribuir role cayena_user
  IF public.is_cayena_email(NEW.email) THEN
    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (NEW.id, 'cayena_user', NEW.id)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- 3. Garantir que o trigger esteja ativo
DROP TRIGGER IF EXISTS on_auth_user_created_assign_role ON auth.users;
CREATE TRIGGER on_auth_user_created_assign_role
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_default_role_to_new_user();

-- 4. Atualizar função de criação de perfil para também garantir role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  -- Criar perfil
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data ->> 'full_name', '')
  );
  
  -- Garantir que tem role 'user' (dupla verificação)
  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (new.id, 'user', new.id)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN new;
END;
$$;