-- Garantir que todos os dados importados estejam disponíveis para todos os usuários autenticados

-- Verificar e atualizar políticas para dados principais (caso não estejam corretas)
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver dados importados" ON public.manual_indicators;
CREATE POLICY "Todos os usuários autenticados podem ver dados importados"
ON public.manual_indicators
FOR SELECT
TO authenticated
USING (true);

-- Permitir que todos usuários autenticados insiram dados manuais
DROP POLICY IF EXISTS "Usuários autenticados podem inserir manual_indicators" ON public.manual_indicators;
CREATE POLICY "Usuários autenticados podem inserir manual_indicators"
ON public.manual_indicators
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Permitir que todos usuários autenticados atualizem dados manuais
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar manual_indicators" ON public.manual_indicators;
CREATE POLICY "Usuários autenticados podem atualizar manual_indicators"
ON public.manual_indicators
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Permitir que todos usuários autenticados deletem dados manuais
DROP POLICY IF EXISTS "Usuários autenticados podem deletar manual_indicators" ON public.manual_indicators;
CREATE POLICY "Usuários autenticados podem deletar manual_indicators"
ON public.manual_indicators
FOR DELETE
TO authenticated
USING (true);

-- Garantir que estratégias salvas estejam disponíveis para todos
DROP POLICY IF EXISTS "Todos os usuários autenticados podem gerenciar estratégias" ON public.saved_strategies;
CREATE POLICY "Todos os usuários autenticados podem gerenciar estratégias"
ON public.saved_strategies
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Comentário: As tabelas de maiores_valores já estão configuradas para acesso universal
-- Comentário: Os perfis de usuário também já estão acessíveis a todos