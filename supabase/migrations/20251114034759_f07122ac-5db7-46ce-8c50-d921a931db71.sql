-- Verificar e remover a constraint de tipo se existir
ALTER TABLE public.material_apoio 
DROP CONSTRAINT IF EXISTS material_apoio_tipo_check;

-- Criar nova constraint com os tipos corretos incluindo "Documento"
ALTER TABLE public.material_apoio
ADD CONSTRAINT material_apoio_tipo_check 
CHECK (tipo IN ('Documento', 'Documento (com editor)', 'Vídeo', 'GIF', 'Foto', 'Texto', 'Link'));