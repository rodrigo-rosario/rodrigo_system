-- Verificar e atualizar políticas para maiores_valores_data
-- Garantir que todos os usuários autenticados vejam todos os dados

-- Remover políticas restritivas existentes
DROP POLICY IF EXISTS "Todos os usuários autenticados podem inserir dados de maiores valores" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Usuários podem ver apenas seus próprios dados" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Dados visíveis apenas para quem importou" ON public.maiores_valores_data;

-- Criar políticas que permitem acesso total para todos os usuários autenticados
CREATE POLICY "Acesso total para todos os usuários autenticados - SELECT"
ON public.maiores_valores_data
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Acesso total para todos os usuários autenticados - INSERT"
ON public.maiores_valores_data
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Acesso total para todos os usuários autenticados - UPDATE"
ON public.maiores_valores_data
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Acesso total para todos os usuários autenticados - DELETE"
ON public.maiores_valores_data
FOR DELETE
TO authenticated
USING (true);