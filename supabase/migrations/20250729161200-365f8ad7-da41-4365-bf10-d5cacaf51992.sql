-- Corrigir políticas RLS para registros_envio_arquivos
DROP POLICY IF EXISTS "Colaborativo total - registros_envio_arquivos" ON public.registros_envio_arquivos;

CREATE POLICY "Usuários autenticados podem gerenciar registros de envio"
ON public.registros_envio_arquivos
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Corrigir políticas do storage bucket registros-envio
DROP POLICY IF EXISTS "Todos podem acessar registros-envio" ON storage.objects;
DROP POLICY IF EXISTS "Usuários podem fazer upload em registros-envio" ON storage.objects;

-- Política para visualizar arquivos do bucket registros-envio
CREATE POLICY "Usuários autenticados podem ver registros de envio"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'registros-envio');

-- Política para upload de arquivos no bucket registros-envio
CREATE POLICY "Usuários autenticados podem fazer upload de registros de envio"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'registros-envio');

-- Política para atualizar arquivos no bucket registros-envio
CREATE POLICY "Usuários autenticados podem atualizar registros de envio"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'registros-envio')
WITH CHECK (bucket_id = 'registros-envio');