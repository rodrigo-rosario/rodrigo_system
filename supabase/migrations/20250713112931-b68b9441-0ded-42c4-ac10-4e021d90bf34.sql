-- Atualizar políticas RLS para garantir que todos os usuários autenticados vejam os dados

-- Política para manual_indicators - garantir acesso para todos usuários autenticados
DROP POLICY IF EXISTS "Enable all operations for manual_indicators" ON public.manual_indicators;
CREATE POLICY "Todos os usuários autenticados podem ver manual_indicators"
ON public.manual_indicators
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Usuários autenticados podem inserir manual_indicators"
ON public.manual_indicators
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar manual_indicators"
ON public.manual_indicators
FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Usuários autenticados podem deletar manual_indicators"
ON public.manual_indicators
FOR DELETE
TO authenticated
USING (true);

-- Política para saved_strategies - garantir acesso para todos usuários autenticados
DROP POLICY IF EXISTS "Permitir visualizar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Permitir criar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Permitir atualizar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Permitir deletar estratégias" ON public.saved_strategies;

CREATE POLICY "Todos os usuários autenticados podem ver estratégias"
ON public.saved_strategies
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Todos os usuários autenticados podem inserir estratégias"
ON public.saved_strategies
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Todos os usuários autenticados podem atualizar estratégias"
ON public.saved_strategies
FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Admins podem deletar estratégias"
ON public.saved_strategies
FOR DELETE
TO authenticated
USING (current_user_has_role('admin') OR current_user_has_role('master'));

-- Garantir que todos os usuários autenticados possam ver profiles
DROP POLICY IF EXISTS "Usuários podem ver todos os perfis" ON public.profiles;
CREATE POLICY "Todos os usuários autenticados podem ver todos os perfis"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);