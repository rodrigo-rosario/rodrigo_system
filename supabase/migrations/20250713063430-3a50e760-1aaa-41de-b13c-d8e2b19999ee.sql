-- Executar a função para atribuir permissões de master ao Paulo Brenner
SELECT public.assign_master_to_paulo();

-- Verificar se o Paulo Brenner tem as permissões corretas
SELECT 
  au.id,
  au.email,
  p.full_name,
  ARRAY_AGG(ur.role) as roles
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.user_id
LEFT JOIN public.user_roles ur ON au.id = ur.user_id
WHERE p.full_name = 'Paulo Brenner' OR au.email ILIKE '%paulo%'
GROUP BY au.id, au.email, p.full_name;