-- Criar tabela para dados de maiores valores importados
CREATE TABLE public.maiores_valores_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cpf_cnpj TEXT NOT NULL,
  cliente TEXT NOT NULL,
  nota_fiscal TEXT NOT NULL,
  parcela TEXT NULL, -- Para o modelo "Outros" que inclui parcela
  vencimento DATE NOT NULL,
  valor DECIMAL(15,2) NOT NULL,
  tipo_base TEXT NOT NULL CHECK (tipo_base IN ('cayena', 'outros')),
  data_importacao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  imported_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar índices para melhor performance
CREATE INDEX idx_maiores_valores_cpf_cnpj ON public.maiores_valores_data(cpf_cnpj);
CREATE INDEX idx_maiores_valores_cliente ON public.maiores_valores_data(cliente);
CREATE INDEX idx_maiores_valores_valor ON public.maiores_valores_data(valor);
CREATE INDEX idx_maiores_valores_vencimento ON public.maiores_valores_data(vencimento);
CREATE INDEX idx_maiores_valores_tipo_base ON public.maiores_valores_data(tipo_base);

-- Habilitar RLS
ALTER TABLE public.maiores_valores_data ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Usuários autenticados podem ver todos os dados de maiores valores" 
ON public.maiores_valores_data 
FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Usuários autenticados podem inserir dados de maiores valores" 
ON public.maiores_valores_data 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = imported_by);

CREATE POLICY "Usuários autenticados podem atualizar dados de maiores valores" 
ON public.maiores_valores_data 
FOR UPDATE 
TO authenticated 
USING (true);

CREATE POLICY "Admins podem deletar dados de maiores valores" 
ON public.maiores_valores_data 
FOR DELETE 
TO authenticated 
USING (current_user_has_role('admin') OR current_user_has_role('master'));

-- Trigger para atualizar updated_at
CREATE TRIGGER update_maiores_valores_data_updated_at
BEFORE UPDATE ON public.maiores_valores_data
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();