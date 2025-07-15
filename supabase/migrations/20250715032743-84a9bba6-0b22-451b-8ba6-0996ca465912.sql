-- Inserir permissões para os usuários Cayena existentes
INSERT INTO public.user_permissions (user_id, permission, granted_by)
SELECT 
  ur.user_id,
  'view_gestao_pessoas',
  ur.user_id
FROM public.user_roles ur
WHERE ur.role = 'cayena_user'
ON CONFLICT (user_id, permission) DO NOTHING;