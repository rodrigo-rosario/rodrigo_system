-- Remover política restritiva de INSERT no bucket avatars
DROP POLICY IF EXISTS "Usuários podem fazer upload de seus avatars" ON storage.objects;

-- Criar nova política que permite usuários Cayena fazerem upload de avatares de pessoas
CREATE POLICY "Usuários Cayena podem fazer upload de avatares"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (
  bucket_id = 'avatars' 
  AND (
    -- Próprio usuário pode fazer upload na sua pasta
    ((auth.uid())::text = (storage.foldername(name))[1])
    OR
    -- Usuários Cayena podem fazer upload em qualquer pasta
    current_user_has_role('cayena_user'::app_role)
  )
);

-- Atualizar política de UPDATE para permitir Cayena
DROP POLICY IF EXISTS "Usuários podem atualizar seus próprios avatars" ON storage.objects;

CREATE POLICY "Usuários podem atualizar avatars"
ON storage.objects
FOR UPDATE
TO public
USING (
  bucket_id = 'avatars'
  AND (
    ((auth.uid())::text = (storage.foldername(name))[1])
    OR
    current_user_has_role('cayena_user'::app_role)
  )
);

-- Atualizar política de DELETE para permitir Cayena
DROP POLICY IF EXISTS "Usuários podem deletar seus próprios avatars" ON storage.objects;

CREATE POLICY "Usuários podem deletar avatars"
ON storage.objects
FOR DELETE
TO public
USING (
  bucket_id = 'avatars'
  AND (
    ((auth.uid())::text = (storage.foldername(name))[1])
    OR
    current_user_has_role('cayena_user'::app_role)
  )
);