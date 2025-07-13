-- Função para atribuir role de master ao Paulo Brenner
CREATE OR REPLACE FUNCTION public.assign_master_to_paulo()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Buscar o UUID do Paulo Brenner
  SELECT au.id INTO user_uuid
  FROM auth.users au 
  JOIN public.profiles p ON au.id = p.user_id
  WHERE p.full_name = 'Paulo Brenner';
  
  -- Se encontrou o usuário, atribuir role de master
  IF user_uuid IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (user_uuid, 'master', user_uuid)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END;
$$;

-- Executar a função
SELECT public.assign_master_to_paulo();