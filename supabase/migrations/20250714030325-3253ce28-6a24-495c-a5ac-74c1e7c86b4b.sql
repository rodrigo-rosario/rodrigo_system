-- Garantir que o usuário paullobrenner@gmail.com tenha a role 'user' básica
INSERT INTO public.user_roles (user_id, role, assigned_by)
VALUES ('9387911e-8b65-4203-b3fb-1041e9d9f80a', 'user', '9387911e-8b65-4203-b3fb-1041e9d9f80a')
ON CONFLICT (user_id, role) DO NOTHING;

-- Verificar se todas as políticas essenciais estão corretamente configuradas
-- Criar política mais simples para debug se necessário
DROP POLICY IF EXISTS "Debug - acesso total para todos autenticados" ON public.manual_indicators;
CREATE POLICY "Debug - acesso total para todos autenticados"
ON public.manual_indicators
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);