-- Aplicar as mesmas políticas de acesso total para as tabelas de gestão de ações
-- Garantir que todos vejam todos os dados importados

-- Para manual_indicators (dados manuais de gestão)
DROP POLICY IF EXISTS "Leitura pública para manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Escrita apenas para usuários autenticados - manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Debug - acesso total para todos autenticados" ON public.manual_indicators;
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.manual_indicators;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver dados importados" ON public.manual_indicators;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar manual_indicators" ON public.manual_indicators;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar manual_indicators" ON public.manual_indicators;

-- Criar política simples para manual_indicators
CREATE POLICY "Acesso completo para todos - manual_indicators"
ON public.manual_indicators
FOR ALL
USING (true)
WITH CHECK (true);

-- Para saved_strategies (estratégias salvas)
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem atualizar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Admins podem deletar estratégias" ON public.saved_strategies;
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.saved_strategies;

-- Criar política simples para saved_strategies
CREATE POLICY "Acesso completo para todos - saved_strategies"
ON public.saved_strategies
FOR ALL
USING (true)
WITH CHECK (true);

-- Garantir que as tabelas estão com RLS habilitado
ALTER TABLE public.manual_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_strategies ENABLE ROW LEVEL SECURITY;