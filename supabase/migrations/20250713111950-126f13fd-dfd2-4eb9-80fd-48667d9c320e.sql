-- Atribuir role padrão para o usuário paullobrenner@gmail.com que não tem role
INSERT INTO public.user_roles (user_id, role, assigned_by)
VALUES ('9387911e-8b65-4203-b3fb-1041e9d9f80a', 'user', '9387911e-8b65-4203-b3fb-1041e9d9f80a')
ON CONFLICT (user_id, role) DO NOTHING;

-- Verificar se as políticas RLS estão permitindo acesso para usuários autenticados
-- Atualizar as políticas para garantir que todos os usuários autenticados possam ver os dados

-- Política para maiores_valores_data
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver dados de maiores valo" ON public.maiores_valores_data;
CREATE POLICY "Todos os usuários autenticados podem ver dados de maiores valores"
ON public.maiores_valores_data
FOR SELECT
TO authenticated
USING (true);

-- Política para maiores_valores_historico  
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver histórico de maiores" ON public.maiores_valores_historico;
CREATE POLICY "Todos os usuários autenticados podem ver histórico de maiores valores"
ON public.maiores_valores_historico
FOR SELECT
TO authenticated
USING (true);

-- Política para maiores_valores_consolidado
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver consolidado de maiore" ON public.maiores_valores_consolidado;
CREATE POLICY "Todos os usuários autenticados podem ver consolidado de maiores valores"
ON public.maiores_valores_consolidado
FOR SELECT
TO authenticated
USING (true);