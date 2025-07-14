-- Políticas RLS para garantir leitura global dos dados importados

-- Maiores valores data
ALTER TABLE public.maiores_valores_data ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura global" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Acesso universal aos dados importados" ON public.maiores_valores_data;
CREATE POLICY "Leitura global"
ON public.maiores_valores_data
FOR SELECT
USING (true);

-- Maiores valores consolidado
ALTER TABLE public.maiores_valores_consolidado ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura global" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar maiores_valores_c" ON public.maiores_valores_consolidado;
CREATE POLICY "Leitura global"
ON public.maiores_valores_consolidado
FOR SELECT
USING (true);

-- Maiores valores histórico
ALTER TABLE public.maiores_valores_historico ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura global" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar maiores_valores_h" ON public.maiores_valores_historico;
CREATE POLICY "Leitura global"
ON public.maiores_valores_historico
FOR SELECT
USING (true);

-- Action campaigns (gestão de ações)
ALTER TABLE public.action_campaigns ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura global" ON public.action_campaigns;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar action_campaigns" ON public.action_campaigns;
CREATE POLICY "Leitura global"
ON public.action_campaigns
FOR SELECT
USING (true);

-- Action schedule
ALTER TABLE public.action_schedule ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura global" ON public.action_schedule;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar action_schedule" ON public.action_schedule;
CREATE POLICY "Leitura global"
ON public.action_schedule
FOR SELECT
USING (true);

-- Action comments
ALTER TABLE public.action_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura global" ON public.action_comments;
DROP POLICY IF EXISTS "Todos os usuários autenticados podem acessar action_comments" ON public.action_comments;
CREATE POLICY "Leitura global"
ON public.action_comments
FOR SELECT
USING (true);

-- Manual indicators (cards do dashboard)
ALTER TABLE public.manual_indicators ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura global" ON public.manual_indicators;
DROP POLICY IF EXISTS "Acesso universal aos indicadores manuais" ON public.manual_indicators;
CREATE POLICY "Leitura global"
ON public.manual_indicators
FOR SELECT
USING (true);