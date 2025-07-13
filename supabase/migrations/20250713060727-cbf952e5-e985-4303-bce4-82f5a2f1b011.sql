-- Remover todas as políticas que dependem das funções antigas
DROP POLICY IF EXISTS "Admins podem ver todas as roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem inserir roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem atualizar roles" ON public.user_roles;  
DROP POLICY IF EXISTS "Admins podem deletar roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins e Masters podem ver todas as roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins e Masters podem inserir roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins e Masters podem atualizar roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins e Masters podem deletar roles" ON public.user_roles;

DROP POLICY IF EXISTS "Admins podem ver todos os perfis" ON public.profiles;
DROP POLICY IF EXISTS "Admins podem atualizar todos os perfis" ON public.profiles;

DROP POLICY IF EXISTS "Admins podem ver todas as permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins podem inserir permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins podem atualizar permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins podem deletar permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins e Masters podem ver todas as permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins e Masters podem inserir permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins e Masters podem atualizar permissões específicas" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins e Masters podem deletar permissões específicas" ON public.user_permissions;