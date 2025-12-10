-- Atualizar função para verificar quem pode aprovar férias
CREATE OR REPLACE FUNCTION can_approve_ferias()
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