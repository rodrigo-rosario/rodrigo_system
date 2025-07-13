-- Recriar políticas para profiles
CREATE POLICY "Admins e Super Admins podem ver todos os perfis"
  ON public.profiles
  FOR SELECT
  USING (current_user_has_role('admin') OR current_user_has_role('master'));

CREATE POLICY "Admins e Super Admins podem atualizar todos os perfis"
  ON public.profiles
  FOR UPDATE
  USING (current_user_has_role('admin') OR current_user_has_role('master'));

-- Recriar políticas para user_permissions
CREATE POLICY "Admins e Super Admins podem ver todas as permissões específicas"
  ON public.user_permissions
  FOR SELECT
  USING (current_user_has_role('admin') OR current_user_has_role('master'));

CREATE POLICY "Admins e Super Admins podem inserir permissões específicas"
  ON public.user_permissions
  FOR INSERT
  WITH CHECK (current_user_has_role('admin') OR current_user_has_role('master'));

CREATE POLICY "Admins e Super Admins podem atualizar permissões específicas"
  ON public.user_permissions
  FOR UPDATE
  USING (current_user_has_role('admin') OR current_user_has_role('master'));

CREATE POLICY "Admins e Super Admins podem deletar permissões específicas"
  ON public.user_permissions
  FOR DELETE
  USING (current_user_has_role('admin') OR current_user_has_role('master'));