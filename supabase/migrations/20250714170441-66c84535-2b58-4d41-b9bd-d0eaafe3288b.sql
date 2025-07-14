-- Criar bucket para armazenar arquivos das solicitações
INSERT INTO storage.buckets (id, name, public) 
VALUES ('solicitacoes-campanhas', 'solicitacoes-campanhas', false);

-- Criar políticas para o bucket
CREATE POLICY "Usuários autenticados podem fazer upload de arquivos"
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'solicitacoes-campanhas' AND auth.uid() IS NOT NULL);

CREATE POLICY "Usuários podem ver seus próprios arquivos"
ON storage.objects FOR SELECT 
USING (bucket_id = 'solicitacoes-campanhas' AND auth.uid() IS NOT NULL);

CREATE POLICY "Usuários Cayena podem ver todos os arquivos"
ON storage.objects FOR SELECT 
USING (bucket_id = 'solicitacoes-campanhas' AND public.current_user_has_role('cayena_user'));

-- Criar tabela para solicitações de campanhas
CREATE TABLE public.solicitacoes_campanhas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome_campanha TEXT NOT NULL,
  faixa_atraso TEXT NOT NULL,
  valor NUMERIC NOT NULL,
  observacoes TEXT,
  arquivo_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'em_analise',
  motivo_status TEXT,
  data_envio_campanha DATE,
  motivo_envio TEXT,
  criado_por UUID NOT NULL,
  nome_usuario TEXT NOT NULL,
  email_usuario TEXT NOT NULL,
  foto_usuario TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.solicitacoes_campanhas ENABLE ROW LEVEL SECURITY;

-- Políticas para solicitacoes_campanhas
CREATE POLICY "Todos podem ver todas as solicitações"
ON public.solicitacoes_campanhas FOR SELECT 
USING (true);

CREATE POLICY "Usuários podem criar suas próprias solicitações"
ON public.solicitacoes_campanhas FOR INSERT 
WITH CHECK (auth.uid() = criado_por);

CREATE POLICY "Usuários podem deletar suas próprias solicitações"
ON public.solicitacoes_campanhas FOR DELETE 
USING (auth.uid() = criado_por);

CREATE POLICY "Apenas usuários Cayena podem atualizar status"
ON public.solicitacoes_campanhas FOR UPDATE 
USING (public.current_user_has_role('cayena_user'));

-- Trigger para atualizar updated_at
CREATE TRIGGER update_solicitacoes_campanhas_updated_at
BEFORE UPDATE ON public.solicitacoes_campanhas
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();