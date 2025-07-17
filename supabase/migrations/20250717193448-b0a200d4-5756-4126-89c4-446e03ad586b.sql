-- Criar bucket para registros de envio
INSERT INTO storage.buckets (id, name, public) VALUES ('registros-envio', 'registros-envio', false);

-- Criar policies para o bucket registros-envio
CREATE POLICY "Usuários podem ver registros de envio" ON storage.objects FOR SELECT USING (bucket_id = 'registros-envio');
CREATE POLICY "Sistema pode criar registros de envio" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'registros-envio');

-- Criar tabela para controlar os registros de envio gerados
CREATE TABLE public.registros_envio_arquivos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_importacao DATE NOT NULL,
  nome_arquivo TEXT NOT NULL,
  arquivo_url TEXT NOT NULL,
  total_registros INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'gerado',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID
);

-- Habilitar RLS
ALTER TABLE public.registros_envio_arquivos ENABLE ROW LEVEL SECURITY;

-- Criar policy para acesso colaborativo
CREATE POLICY "Colaborativo total - registros_envio_arquivos" ON public.registros_envio_arquivos FOR ALL USING (true) WITH CHECK (true);

-- Criar trigger para updated_at
CREATE TRIGGER update_registros_envio_arquivos_updated_at
  BEFORE UPDATE ON public.registros_envio_arquivos
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();