-- Drop todas as políticas existentes
DROP POLICY IF EXISTS "Colaborativo total - material_apoio" ON public.material_apoio;
DROP POLICY IF EXISTS "Usuários Cayena podem ver material_apoio" ON public.material_apoio;
DROP POLICY IF EXISTS "Usuários Cayena podem inserir material_apoio" ON public.material_apoio;
DROP POLICY IF EXISTS "Usuários Cayena podem atualizar material_apoio" ON public.material_apoio;
DROP POLICY IF EXISTS "Usuários Cayena podem deletar material_apoio" ON public.material_apoio;

-- Habilitar RLS na tabela
ALTER TABLE public.material_apoio ENABLE ROW LEVEL SECURITY;

-- Política para SELECT (usuários Cayena podem ver)
CREATE POLICY "Cayena users can view material_apoio"
ON public.material_apoio
FOR SELECT
TO authenticated
USING (current_user_has_role('cayena_user'));

-- Política para INSERT (usuários Cayena podem inserir)
CREATE POLICY "Cayena users can insert material_apoio"
ON public.material_apoio
FOR INSERT
TO authenticated
WITH CHECK (current_user_has_role('cayena_user'));

-- Política para UPDATE (usuários Cayena podem atualizar)
CREATE POLICY "Cayena users can update material_apoio"
ON public.material_apoio
FOR UPDATE
TO authenticated
USING (current_user_has_role('cayena_user'))
WITH CHECK (current_user_has_role('cayena_user'));

-- Política para DELETE (usuários Cayena podem deletar)
CREATE POLICY "Cayena users can delete material_apoio"
ON public.material_apoio
FOR DELETE
TO authenticated
USING (current_user_has_role('cayena_user'));