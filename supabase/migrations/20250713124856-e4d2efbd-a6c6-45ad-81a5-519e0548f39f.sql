-- Função para verificar se email é do domínio cayena.com
CREATE OR REPLACE FUNCTION public.is_cayena_email(email_address TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
AS $$
  SELECT email_address LIKE '%@cayena.com'
$$;

-- Função para atribuir role cayena_user e permissão maiores_valores_acesso automaticamente
CREATE OR REPLACE FUNCTION public.assign_cayena_permissions()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário tem email @cayena.com
  IF public.is_cayena_email(NEW.email) THEN
    -- Atribuir role cayena_user
    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (NEW.id, 'cayena_user', NEW.id)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    -- Atribuir permissão maiores_valores_acesso
    INSERT INTO public.user_permissions (user_id, permission, granted_by)
    VALUES (NEW.id, 'maiores_valores_acesso', NEW.id)
    ON CONFLICT (user_id, permission) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger para novos usuários
CREATE TRIGGER assign_cayena_permissions_trigger
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_cayena_permissions();

-- Migrar usuários existentes com email @cayena.com
DO $$
DECLARE
  user_record RECORD;
BEGIN
  FOR user_record IN 
    SELECT id, email FROM auth.users WHERE email LIKE '%@cayena.com'
  LOOP
    -- Atribuir role cayena_user
    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (user_record.id, 'cayena_user', user_record.id)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    -- Atribuir permissão maiores_valores_acesso
    INSERT INTO public.user_permissions (user_id, permission, granted_by)
    VALUES (user_record.id, 'maiores_valores_acesso', user_record.id)
    ON CONFLICT (user_id, permission) DO NOTHING;
  END LOOP;
END;
$$;