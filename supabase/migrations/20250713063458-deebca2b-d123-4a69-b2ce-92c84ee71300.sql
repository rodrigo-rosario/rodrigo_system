-- Função para garantir acesso master ao primeiro usuário registrado (caso seja o Paulo)
CREATE OR REPLACE FUNCTION public.ensure_first_user_is_master()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  first_user_id UUID;
BEGIN
  -- Buscar o primeiro usuário registrado
  SELECT id INTO first_user_id
  FROM auth.users
  ORDER BY created_at ASC
  LIMIT 1;
  
  -- Se encontrou um usuário, garantir que ele seja master
  IF first_user_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (first_user_id, 'master', first_user_id)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE 'Permissões de master atribuídas ao usuário: %', first_user_id;
  END IF;
END;
$$;

-- Executar a função
SELECT public.ensure_first_user_is_master();

-- Verificar todos os usuários e suas permissões
SELECT 
  au.id,
  au.email,
  au.created_at,
  COALESCE(p.full_name, 'Nome não definido') as full_name,
  COALESCE(ARRAY_AGG(ur.role) FILTER (WHERE ur.role IS NOT NULL), ARRAY[]::public.app_role[]) as roles
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.user_id
LEFT JOIN public.user_roles ur ON au.id = ur.user_id
GROUP BY au.id, au.email, au.created_at, p.full_name
ORDER BY au.created_at ASC;