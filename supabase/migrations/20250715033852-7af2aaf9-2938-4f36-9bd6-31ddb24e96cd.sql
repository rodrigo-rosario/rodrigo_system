-- Atualizar políticas RLS para ferias_solicitacoes
-- Remover política existente
DROP POLICY IF EXISTS "Apenas usuários Cayena podem acessar ferias_solicitacoes" ON public.ferias_solicitacoes;

-- Criar novas políticas mais específicas
-- Usuários podem ver suas próprias solicitações
CREATE POLICY "Usuários podem ver suas próprias solicitações" 
ON public.ferias_solicitacoes 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.pessoas p 
    WHERE p.id = pessoa_id 
    AND p.user_id = auth.uid()
  )
);

-- Responsáveis pela aprovação podem ver todas (função can_approve_ferias já existe)
CREATE POLICY "Responsáveis podem ver todas as solicitações" 
ON public.ferias_solicitacoes 
FOR SELECT 
USING (can_approve_ferias());

-- Usuários podem inserir solicitações para si mesmos
CREATE POLICY "Usuários podem inserir suas próprias solicitações" 
ON public.ferias_solicitacoes 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.pessoas p 
    WHERE p.id = pessoa_id 
    AND p.user_id = auth.uid()
  )
);

-- Responsáveis podem atualizar solicitações
CREATE POLICY "Responsáveis podem atualizar solicitações" 
ON public.ferias_solicitacoes 
FOR UPDATE 
USING (can_approve_ferias());

-- Usuários podem excluir suas próprias solicitações (quando em análise)
CREATE POLICY "Usuários podem excluir suas próprias solicitações" 
ON public.ferias_solicitacoes 
FOR DELETE 
USING (
  status = 'em_analise' AND
  EXISTS (
    SELECT 1 FROM public.pessoas p 
    WHERE p.id = pessoa_id 
    AND p.user_id = auth.uid()
  )
);