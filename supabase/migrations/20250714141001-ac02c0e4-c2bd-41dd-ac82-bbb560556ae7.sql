-- Desabilitar Row Level Security em todas as tabelas
-- Isso permitirá acesso total aos dados sem políticas restritivas

ALTER TABLE public.maiores_valores_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.maiores_valores_consolidado DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.maiores_valores_historico DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_campaigns DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_schedule DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.manual_indicators DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_strategies DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_logs DISABLE ROW LEVEL SECURITY;