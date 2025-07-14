-- Atualizar políticas RLS para permitir que todos os usuários autenticados 
-- possam visualizar os dados de maiores valores

-- Primeiro, vamos verificar as políticas atuais
-- E depois atualizar para garantir acesso de visualização para usuários externos

-- Política para maiores_valores_data (já está correta, permite visualização para todos)
-- A política "Todos os usuários autenticados podem ver dados de maiores valo" 
-- já permite que qualquer usuário autenticado veja os dados

-- Política para maiores_valores_historico (já está correta, permite visualização para todos)  
-- A política "Todos os usuários autenticados podem ver histórico de maiores"
-- já permite que qualquer usuário autenticado veja os histórico

-- Política para maiores_valores_consolidado (já está correta, permite visualização para todos)
-- A política "Todos os usuários autenticados podem ver consolidado de maiore"
-- já permite que qualquer usuário autenticado veja os dados consolidados

-- Vamos garantir que as permissões de inserção sejam limitadas apenas para usuários com permissão
-- mas mantendo a visualização aberta para todos os usuários autenticados

-- Atualizar política de inserção para maiores_valores_data para verificar permissão
DROP POLICY IF EXISTS "Usuários autenticados podem inserir dados de maiores valores" ON public.maiores_valores_data;

CREATE POLICY "Usuários com permissão podem inserir dados de maiores valores" 
ON public.maiores_valores_data 
FOR INSERT 
WITH CHECK (
  -- Permitir inserção para usuários com permissão maiores_valores_gestao 
  -- ou usuários cayena_user (que já têm maiores_valores_acesso)
  current_user_has_permission('maiores_valores_gestao'::system_permission) OR
  current_user_has_permission('maiores_valores_acesso'::system_permission)
);

-- Atualizar política de atualização para maiores_valores_data
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar dados de maiores valores" ON public.maiores_valores_data;

CREATE POLICY "Usuários com permissão podem atualizar dados de maiores valores" 
ON public.maiores_valores_data 
FOR UPDATE 
USING (
  current_user_has_permission('maiores_valores_gestao'::system_permission) OR
  current_user_has_permission('maiores_valores_acesso'::system_permission)
);

-- Manter as políticas de visualização como estão (permitindo todos os usuários autenticados)
-- Isso garante que usuários externos possam visualizar os dados importados,
-- mas apenas usuários com permissões específicas possam importar/modificar dados