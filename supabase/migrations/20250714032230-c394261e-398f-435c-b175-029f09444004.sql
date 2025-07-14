-- Atualizar função para permitir que usuários Cayena excluam usuários
CREATE OR REPLACE FUNCTION public.admin_delete_user(target_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é cayena_user, admin ou master
  IF NOT (public.current_user_has_role('cayena_user') OR public.current_user_has_role('admin') OR public.current_user_has_role('master')) THEN
    RAISE EXCEPTION 'Acesso negado: apenas usuários Cayena ou administradores podem excluir usuários';
  END IF;

  -- Verificar se não está tentando excluir a si mesmo
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Não é possível excluir seu próprio usuário';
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