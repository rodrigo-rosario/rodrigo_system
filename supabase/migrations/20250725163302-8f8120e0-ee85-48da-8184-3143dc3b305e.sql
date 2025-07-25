-- Remover políticas existentes que estão causando problema
DROP POLICY IF EXISTS "Usuários podem inserir seus próprios consentimentos" ON public.lgpd_consents;
DROP POLICY IF EXISTS "Usuários podem ver seus próprios consentimentos" ON public.lgpd_consents;
DROP POLICY IF EXISTS "Usuários podem atualizar seus próprios consentimentos" ON public.lgpd_consents;

-- Criar novas políticas mais simples
CREATE POLICY "Usuários podem inserir consentimentos" 
ON public.lgpd_consents 
FOR INSERT 
WITH CHECK (auth.uid() = user_id OR auth.uid() IS NOT NULL);

CREATE POLICY "Usuários podem ver seus próprios consentimentos" 
ON public.lgpd_consents 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus próprios consentimentos" 
ON public.lgpd_consents 
FOR UPDATE 
USING (auth.uid() = user_id);