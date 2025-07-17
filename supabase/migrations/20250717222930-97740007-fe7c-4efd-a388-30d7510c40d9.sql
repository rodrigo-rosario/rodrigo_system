-- Atribuir role de admin ao Paulo Brenner
INSERT INTO public.user_roles (user_id, role, assigned_by)
SELECT au.id, 'admin', au.id
FROM auth.users au 
JOIN public.profiles p ON au.id = p.user_id
WHERE au.email = 'paulo.souza@cayena.com'
ON CONFLICT (user_id, role) DO NOTHING;