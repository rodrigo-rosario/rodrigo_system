-- Corrigir políticas RLS para permitir que todos os usuários vejam dados importados e manuais

-- Atualizar políticas para maiores_valores_data
DROP POLICY IF EXISTS "Usuários autenticados podem inserir dados de maiores valores" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar dados de maiores valores" ON public.maiores_valores_data;

CREATE POLICY "Usuários autenticados podem inserir dados de maiores valores"
ON public.maiores_valores_data
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar dados de maiores valores"
ON public.maiores_valores_data
FOR UPDATE
TO authenticated
USING (true);

-- Atualizar políticas para maiores_valores_historico
DROP POLICY IF EXISTS "Usuários autenticados podem inserir histórico de maiores valo" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar histórico de maiores va" ON public.maiores_valores_historico;

CREATE POLICY "Usuários autenticados podem inserir histórico de maiores valores"
ON public.maiores_valores_historico
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar histórico de maiores valores"
ON public.maiores_valores_historico
FOR UPDATE
TO authenticated
USING (true);

-- Atualizar políticas para maiores_valores_consolidado
DROP POLICY IF EXISTS "Usuários autenticados podem inserir consolidado de maiores val" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar consolidado de maiores v" ON public.maiores_valores_consolidado;

CREATE POLICY "Usuários autenticados podem inserir consolidado de maiores valores"
ON public.maiores_valores_consolidado
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar consolidado de maiores valores"
ON public.maiores_valores_consolidado
FOR UPDATE
TO authenticated
USING (true);