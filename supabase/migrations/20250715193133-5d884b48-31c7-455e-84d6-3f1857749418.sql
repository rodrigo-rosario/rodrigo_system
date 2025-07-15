-- Criar tabela para registrar disparos individuais por telefone
CREATE TABLE public.disparos_telefone (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cpf_cnpj TEXT NOT NULL,
  telefone TEXT NOT NULL,
  data_hora TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  evento TEXT NOT NULL DEFAULT 'Envio em massa de WhatsApp',
  status_envio TEXT DEFAULT 'enviado',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar índices para melhor performance
CREATE INDEX idx_disparos_telefone_cpf_cnpj ON public.disparos_telefone(cpf_cnpj);
CREATE INDEX idx_disparos_telefone_telefone ON public.disparos_telefone(telefone);
CREATE INDEX idx_disparos_telefone_data_hora ON public.disparos_telefone(data_hora);

-- Habilitar RLS
ALTER TABLE public.disparos_telefone ENABLE ROW LEVEL SECURITY;

-- Criar política para acesso colaborativo
CREATE POLICY "Colaborativo total - disparos_telefone" 
ON public.disparos_telefone 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Adicionar trigger para atualizar updated_at
CREATE TRIGGER update_disparos_telefone_updated_at
  BEFORE UPDATE ON public.disparos_telefone
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Criar função para obter estatísticas de disparos por CPF/CNPJ
CREATE OR REPLACE FUNCTION public.get_disparos_stats_by_cpf(cpf_search TEXT)
RETURNS TABLE (
  cpf_cnpj TEXT,
  total_disparos BIGINT,
  telefones_disparos JSONB,
  ultimo_disparo TIMESTAMP WITH TIME ZONE,
  primeiro_disparo TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH disparos_agrupados AS (
    SELECT 
      dt.cpf_cnpj,
      dt.telefone,
      COUNT(*) as quantidade_disparos,
      MAX(dt.data_hora) as ultimo_disparo_telefone,
      MIN(dt.data_hora) as primeiro_disparo_telefone
    FROM public.disparos_telefone dt
    WHERE dt.cpf_cnpj = cpf_search
    GROUP BY dt.cpf_cnpj, dt.telefone
  ),
  estatisticas AS (
    SELECT 
      da.cpf_cnpj,
      SUM(da.quantidade_disparos) as total_disparos,
      jsonb_agg(
        jsonb_build_object(
          'telefone', da.telefone,
          'quantidade', da.quantidade_disparos,
          'ultimo_disparo', da.ultimo_disparo_telefone,
          'primeiro_disparo', da.primeiro_disparo_telefone
        ) ORDER BY da.quantidade_disparos DESC
      ) as telefones_disparos,
      MAX(da.ultimo_disparo_telefone) as ultimo_disparo,
      MIN(da.primeiro_disparo_telefone) as primeiro_disparo
    FROM disparos_agrupados da
    GROUP BY da.cpf_cnpj
  )
  SELECT 
    e.cpf_cnpj,
    e.total_disparos,
    e.telefones_disparos,
    e.ultimo_disparo,
    e.primeiro_disparo
  FROM estatisticas e;
END;
$$;

-- Criar função para registrar novo disparo
CREATE OR REPLACE FUNCTION public.registrar_disparo(
  p_cpf_cnpj TEXT,
  p_telefone TEXT,
  p_evento TEXT DEFAULT 'Envio em massa de WhatsApp'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  disparo_id UUID;
BEGIN
  INSERT INTO public.disparos_telefone (cpf_cnpj, telefone, evento)
  VALUES (p_cpf_cnpj, p_telefone, p_evento)
  RETURNING id INTO disparo_id;
  
  RETURN disparo_id;
END;
$$;