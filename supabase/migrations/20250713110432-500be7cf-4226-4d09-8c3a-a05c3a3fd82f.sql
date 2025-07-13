-- Atualizar políticas RLS para tornar os dados públicos para todos os usuários autenticados

-- Política para maiores_valores_data - permitir SELECT para todos os usuários autenticados
DROP POLICY IF EXISTS "Usuários autenticados podem ver todos os dados de maiores valo" ON public.maiores_valores_data;
CREATE POLICY "Todos os usuários autenticados podem ver dados de maiores valores"
ON public.maiores_valores_data
FOR SELECT
TO authenticated
USING (true);

-- Política para maiores_valores_historico - permitir SELECT para todos os usuários autenticados  
DROP POLICY IF EXISTS "Usuários autenticados podem ver histórico de maiores valores" ON public.maiores_valores_historico;
CREATE POLICY "Todos os usuários autenticados podem ver histórico de maiores valores"
ON public.maiores_valores_historico
FOR SELECT
TO authenticated
USING (true);

-- Política para maiores_valores_consolidado - permitir SELECT para todos os usuários autenticados
DROP POLICY IF EXISTS "Usuários autenticados podem ver consolidado de maiores valores" ON public.maiores_valores_consolidado;
CREATE POLICY "Todos os usuários autenticados podem ver consolidado de maiores valores"
ON public.maiores_valores_consolidado
FOR SELECT
TO authenticated
USING (true);

-- Função para atribuir role padrão para novos usuários
CREATE OR REPLACE FUNCTION public.assign_default_role_to_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Atribuir role 'user' para cada novo usuário
  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (NEW.id, 'user', NEW.id)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Trigger para atribuir role padrão automaticamente
DROP TRIGGER IF EXISTS on_auth_user_created_assign_role ON auth.users;
CREATE TRIGGER on_auth_user_created_assign_role
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_default_role_to_new_user();