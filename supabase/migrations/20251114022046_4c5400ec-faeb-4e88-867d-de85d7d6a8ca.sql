-- Função para verificar se o usuário pode gerenciar férias (excluir histórico)
CREATE OR REPLACE FUNCTION can_manage_ferias()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM auth.users
    WHERE id = auth.uid()
    AND email IN ('jessica@cayena.com', 'paulo.souza@cayena.com')
  );
$$;

-- Adicionar política de DELETE para ferias_historico
DROP POLICY IF EXISTS "Responsáveis podem excluir histórico" ON public.ferias_historico;

CREATE POLICY "Responsáveis podem excluir histórico"
ON public.ferias_historico
FOR DELETE
USING (can_manage_ferias());