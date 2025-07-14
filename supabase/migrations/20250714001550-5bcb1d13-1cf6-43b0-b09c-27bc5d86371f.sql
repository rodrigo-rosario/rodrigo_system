-- Remover todas as restrições e permitir acesso completo para todos os usuários autenticados

-- Atualizar políticas para maiores_valores_data
DROP POLICY IF EXISTS "Usuários com permissão podem inserir dados de maiores valores" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Usuários com permissão podem atualizar dados de maiores valores" ON public.maiores_valores_data;

-- Recriar políticas mais permissivas
CREATE POLICY "Todos os usuários autenticados podem inserir dados de maiores valores" 
ON public.maiores_valores_data 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Todos os usuários autenticados podem atualizar dados de maiores valores" 
ON public.maiores_valores_data 
FOR UPDATE 
USING (true);

-- Garantir que as políticas de histórico e consolidado também sejam abertas
DROP POLICY IF EXISTS "Usuários autenticados podem inserir histórico de maiores valo" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar histórico de maiores va" ON public.maiores_valores_historico;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir consolidado de maiores val" ON public.maiores_valores_consolidado;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar consolidado de maiores v" ON public.maiores_valores_consolidado;

-- Recriar políticas abertas para histórico
CREATE POLICY "Todos os usuários autenticados podem inserir histórico de maiores valores" 
ON public.maiores_valores_historico 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Todos os usuários autenticados podem atualizar histórico de maiores valores" 
ON public.maiores_valores_historico 
FOR UPDATE 
USING (true);

-- Recriar políticas abertas para consolidado
CREATE POLICY "Todos os usuários autenticados podem inserir consolidado de maiores valores" 
ON public.maiores_valores_consolidado 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Todos os usuários autenticados podem atualizar consolidado de maiores valores" 
ON public.maiores_valores_consolidado 
FOR UPDATE 
USING (true);