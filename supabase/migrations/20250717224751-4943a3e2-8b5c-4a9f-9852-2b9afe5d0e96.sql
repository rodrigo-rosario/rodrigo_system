-- Restaurar permissões de master para Paulo Brenner
INSERT INTO public.user_roles (user_id, role, assigned_by)
SELECT au.id, 'master'::app_role, au.id
FROM auth.users au 
WHERE au.email = 'paulo.souza@cayena.com'
ON CONFLICT (user_id, role) DO NOTHING;