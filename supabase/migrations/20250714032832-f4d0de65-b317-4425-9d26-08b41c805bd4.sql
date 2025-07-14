-- Atualizar políticas para permitir que todos os usuários autenticados vejam todos os dados

-- Para manual_indicators (dados do formulário manual)
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver manual_indicators" ON public.manual_indicators;
CREATE POLICY "Todos os usuários autenticados podem ver manual_indicators"
ON public.manual_indicators
FOR SELECT
TO authenticated
USING (true);

-- Para saved_strategies (estratégias salvas)
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver estratégias" ON public.saved_strategies;
CREATE POLICY "Todos os usuários autenticados podem ver estratégias"
ON public.saved_strategies
FOR SELECT
TO authenticated
USING (true);

-- Para system_logs (logs do sistema) - manter restrição apenas para admins
-- Já está configurado corretamente

-- Para profiles - garantir que todos possam ver todos os perfis
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver todos os perfis" ON public.profiles;
CREATE POLICY "Todos os usuários autenticados podem ver todos os perfis"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- Comentário: As tabelas de maiores_valores já estão configuradas para permitir acesso a todos os usuários autenticados