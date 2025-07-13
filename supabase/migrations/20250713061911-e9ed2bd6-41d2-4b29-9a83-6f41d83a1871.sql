-- Função para resetar senha de usuário (apenas para admins e super admins)
CREATE OR REPLACE FUNCTION public.admin_reset_user_password(target_user_id UUID, new_password TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin ou super admin
  IF NOT (public.current_user_has_role('admin') OR public.current_user_has_role('master')) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem resetar senhas';
  END IF;

  -- Atualizar a senha do usuário
  UPDATE auth.users 
  SET 
    encrypted_password = crypt(new_password, gen_salt('bf')),
    updated_at = now()
  WHERE id = target_user_id;

  RETURN FOUND;
END;
$$;

-- Função para excluir usuário (apenas para admins e super admins)
CREATE OR REPLACE FUNCTION public.admin_delete_user(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin ou super admin
  IF NOT (public.current_user_has_role('admin') OR public.current_user_has_role('master')) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem excluir usuários';
  END IF;

  -- Verificar se não está tentando excluir a si mesmo
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Não é possível excluir seu próprio usuário';
  END IF;

  -- Verificar se o usuário a ser excluído é um super admin e o usuário atual não é super admin
  IF public.has_role(target_user_id, 'master') AND NOT public.current_user_has_role('master') THEN
    RAISE EXCEPTION 'Apenas super administradores podem excluir outros super administradores';
  END IF;

  -- Primeiro deletar todas as roles e permissões do usuário
  DELETE FROM public.user_permissions WHERE user_id = target_user_id;
  DELETE FROM public.user_roles WHERE user_id = target_user_id;
  DELETE FROM public.profiles WHERE user_id = target_user_id;
  
  -- Finalmente deletar o usuário da tabela auth.users
  DELETE FROM auth.users WHERE id = target_user_id;

  RETURN FOUND;
END;
$$;