-- Criar tabela para armazenar snapshots históricos de dados importados por data
CREATE TABLE public.dados_historicos_snapshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_snapshot DATE NOT NULL,
  total_registros INTEGER NOT NULL DEFAULT 0,
  
  -- Campos agregados dos dados importados
  total_valor NUMERIC NOT NULL DEFAULT 0,
  total_risco NUMERIC NOT NULL DEFAULT 0,
  media_atraso NUMERIC NOT NULL DEFAULT 0,
  
  -- Distribuição por faixas de atraso
  faixa_1_30_dias INTEGER NOT NULL DEFAULT 0,
  faixa_31_60_dias INTEGER NOT NULL DEFAULT 0,
  faixa_61_90_dias INTEGER NOT NULL DEFAULT 0,
  faixa_mais_90_dias INTEGER NOT NULL DEFAULT 0,
  
  -- Distribuição por score
  score_baixo INTEGER NOT NULL DEFAULT 0,  -- score 1-2
  score_medio INTEGER NOT NULL DEFAULT 0,  -- score 3-4
  score_alto INTEGER NOT NULL DEFAULT 0,   -- score 5
  
  -- Distribuição por valor
  valor_ate_1000 INTEGER NOT NULL DEFAULT 0,
  valor_1000_5000 INTEGER NOT NULL DEFAULT 0,
  valor_5000_10000 INTEGER NOT NULL DEFAULT 0,
  valor_acima_10000 INTEGER NOT NULL DEFAULT 0,
  
  -- Indicadores de performance
  mensagens_enviadas INTEGER NOT NULL DEFAULT 0,
  mensagens_entregues INTEGER NOT NULL DEFAULT 0,
  mensagens_lidas INTEGER NOT NULL DEFAULT 0,
  mensagens_erro INTEGER NOT NULL DEFAULT 0,
  
  -- Performance por faixa de atraso
  performance_1_30_enviadas INTEGER NOT NULL DEFAULT 0,
  performance_1_30_entregues INTEGER NOT NULL DEFAULT 0,
  performance_31_60_enviadas INTEGER NOT NULL DEFAULT 0,
  performance_31_60_entregues INTEGER NOT NULL DEFAULT 0,
  performance_61_90_enviadas INTEGER NOT NULL DEFAULT 0,
  performance_61_90_entregues INTEGER NOT NULL DEFAULT 0,
  performance_mais_90_enviadas INTEGER NOT NULL DEFAULT 0,
  performance_mais_90_entregues INTEGER NOT NULL DEFAULT 0,
  
  -- Cliques por botão (JSON para flexibilidade)
  cliques_botoes JSONB DEFAULT '{}',
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Criar tabela para dados históricos detalhados (uma cópia dos dados importados por data)
CREATE TABLE public.dados_historicos_detalhados (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_snapshot DATE NOT NULL,
  
  -- Campos copiados de imported_data_records
  data_envio TEXT NOT NULL,
  atraso INTEGER NOT NULL DEFAULT 0,
  cpf_cnpj TEXT NOT NULL,
  cliente TEXT NOT NULL,
  contrato TEXT NOT NULL,
  vencimento TEXT NOT NULL,
  valor NUMERIC NOT NULL DEFAULT 0,
  risco_total NUMERIC NOT NULL DEFAULT 0,
  score_whatsapp INTEGER NOT NULL DEFAULT 0,
  telefone TEXT NOT NULL,
  valor_atualizado NUMERIC NOT NULL DEFAULT 0,
  valor_atualizado_risco_total NUMERIC NOT NULL DEFAULT 0,
  cpf_cnpj_disparo TEXT NOT NULL,
  valor_menos30 NUMERIC NOT NULL DEFAULT 0,
  risco_total_menos30 NUMERIC NOT NULL DEFAULT 0,
  blocklist TEXT NOT NULL DEFAULT 'não',
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar tabela para mensagens enviadas históricas por data
CREATE TABLE public.mensagens_historicas_detalhadas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_snapshot DATE NOT NULL,
  
  -- Campos copiados de messages_sent_records
  message_id TEXT NOT NULL,
  cliente TEXT NOT NULL,
  cpf_cnpj_disparo TEXT NOT NULL,
  contrato TEXT NOT NULL,
  telefone TEXT NOT NULL,
  score_whatsapp INTEGER NOT NULL DEFAULT 0,
  atraso INTEGER NOT NULL DEFAULT 0,
  valor_atualizado NUMERIC NOT NULL DEFAULT 0,
  data_envio TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Enviado',
  status_entrega TEXT,
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar índices para performance
CREATE INDEX idx_dados_historicos_snapshots_data ON public.dados_historicos_snapshots(data_snapshot);
CREATE INDEX idx_dados_historicos_detalhados_data ON public.dados_historicos_detalhados(data_snapshot);
CREATE INDEX idx_dados_historicos_detalhados_cpf ON public.dados_historicos_detalhados(data_snapshot, cpf_cnpj);
CREATE INDEX idx_mensagens_historicas_data ON public.mensagens_historicas_detalhadas(data_snapshot);
CREATE INDEX idx_mensagens_historicas_cpf ON public.mensagens_historicas_detalhadas(data_snapshot, cpf_cnpj_disparo);

-- Habilitar RLS nas tabelas
ALTER TABLE public.dados_historicos_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dados_historicos_detalhados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensagens_historicas_detalhadas ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS (acesso total colaborativo)
CREATE POLICY "Colaborativo total - dados_historicos_snapshots" 
ON public.dados_historicos_snapshots 
FOR ALL 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Colaborativo total - dados_historicos_detalhados" 
ON public.dados_historicos_detalhados 
FOR ALL 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Colaborativo total - mensagens_historicas_detalhadas" 
ON public.mensagens_historicas_detalhadas 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Criar triggers para updated_at
CREATE TRIGGER update_dados_historicos_snapshots_updated_at
  BEFORE UPDATE ON public.dados_historicos_snapshots
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Criar função para salvar snapshot histórico automaticamente
CREATE OR REPLACE FUNCTION public.salvar_snapshot_historico(data_ref DATE DEFAULT CURRENT_DATE)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  snapshot_id UUID;
  dados_stats RECORD;
  mensagens_stats RECORD;
BEGIN
  -- Verificar se já existe snapshot para esta data
  SELECT id INTO snapshot_id 
  FROM public.dados_historicos_snapshots 
  WHERE data_snapshot = data_ref;
  
  -- Se já existe, deletar para recriar
  IF snapshot_id IS NOT NULL THEN
    DELETE FROM public.dados_historicos_detalhados WHERE data_snapshot = data_ref;
    DELETE FROM public.mensagens_historicas_detalhadas WHERE data_snapshot = data_ref;
    DELETE FROM public.dados_historicos_snapshots WHERE data_snapshot = data_ref;
  END IF;
  
  -- Calcular estatísticas dos dados importados
  SELECT 
    COUNT(*) as total_registros,
    COALESCE(SUM(valor_atualizado), 0) as total_valor,
    COALESCE(SUM(risco_total), 0) as total_risco,
    COALESCE(AVG(atraso), 0) as media_atraso,
    
    -- Distribuição por faixas de atraso
    COUNT(*) FILTER (WHERE atraso BETWEEN 1 AND 30) as faixa_1_30,
    COUNT(*) FILTER (WHERE atraso BETWEEN 31 AND 60) as faixa_31_60,
    COUNT(*) FILTER (WHERE atraso BETWEEN 61 AND 90) as faixa_61_90,
    COUNT(*) FILTER (WHERE atraso > 90) as faixa_mais_90,
    
    -- Distribuição por score
    COUNT(*) FILTER (WHERE score_whatsapp IN (1, 2)) as score_baixo,
    COUNT(*) FILTER (WHERE score_whatsapp IN (3, 4)) as score_medio,
    COUNT(*) FILTER (WHERE score_whatsapp = 5) as score_alto,
    
    -- Distribuição por valor
    COUNT(*) FILTER (WHERE valor_atualizado <= 1000) as valor_ate_1000,
    COUNT(*) FILTER (WHERE valor_atualizado > 1000 AND valor_atualizado <= 5000) as valor_1000_5000,
    COUNT(*) FILTER (WHERE valor_atualizado > 5000 AND valor_atualizado <= 10000) as valor_5000_10000,
    COUNT(*) FILTER (WHERE valor_atualizado > 10000) as valor_acima_10000
  INTO dados_stats
  FROM public.imported_data_records;
  
  -- Calcular estatísticas das mensagens
  SELECT 
    COUNT(*) as total_enviadas,
    COUNT(*) FILTER (WHERE status = 'Entregue') as total_entregues,
    COUNT(*) FILTER (WHERE status = 'Lida') as total_lidas,
    COUNT(*) FILTER (WHERE status = 'Falha') as total_erro
  INTO mensagens_stats
  FROM public.messages_sent_records;
  
  -- Criar snapshot
  INSERT INTO public.dados_historicos_snapshots (
    data_snapshot,
    total_registros,
    total_valor,
    total_risco,
    media_atraso,
    faixa_1_30_dias,
    faixa_31_60_dias,
    faixa_61_90_dias,
    faixa_mais_90_dias,
    score_baixo,
    score_medio,
    score_alto,
    valor_ate_1000,
    valor_1000_5000,
    valor_5000_10000,
    valor_acima_10000,
    mensagens_enviadas,
    mensagens_entregues,
    mensagens_lidas,
    mensagens_erro,
    created_by
  ) VALUES (
    data_ref,
    dados_stats.total_registros,
    dados_stats.total_valor,
    dados_stats.total_risco,
    dados_stats.media_atraso,
    dados_stats.faixa_1_30,
    dados_stats.faixa_31_60,
    dados_stats.faixa_61_90,
    dados_stats.faixa_mais_90,
    dados_stats.score_baixo,
    dados_stats.score_medio,
    dados_stats.score_alto,
    dados_stats.valor_ate_1000,
    dados_stats.valor_1000_5000,
    dados_stats.valor_5000_10000,
    dados_stats.valor_acima_10000,
    mensagens_stats.total_enviadas,
    mensagens_stats.total_entregues,
    mensagens_stats.total_lidas,
    mensagens_stats.total_erro,
    auth.uid()
  ) RETURNING id INTO snapshot_id;
  
  -- Copiar dados detalhados
  INSERT INTO public.dados_historicos_detalhados (
    data_snapshot,
    data_envio,
    atraso,
    cpf_cnpj,
    cliente,
    contrato,
    vencimento,
    valor,
    risco_total,
    score_whatsapp,
    telefone,
    valor_atualizado,
    valor_atualizado_risco_total,
    cpf_cnpj_disparo,
    valor_menos30,
    risco_total_menos30,
    blocklist,
    is_blocked
  )
  SELECT 
    data_ref,
    data_envio,
    atraso,
    cpf_cnpj,
    cliente,
    contrato,
    vencimento,
    valor,
    risco_total,
    score_whatsapp,
    telefone,
    valor_atualizado,
    valor_atualizado_risco_total,
    cpf_cnpj_disparo,
    valor_menos30,
    risco_total_menos30,
    blocklist,
    is_blocked
  FROM public.imported_data_records;
  
  -- Copiar mensagens detalhadas
  INSERT INTO public.mensagens_historicas_detalhadas (
    data_snapshot,
    message_id,
    cliente,
    cpf_cnpj_disparo,
    contrato,
    telefone,
    score_whatsapp,
    atraso,
    valor_atualizado,
    data_envio,
    status,
    status_entrega
  )
  SELECT 
    data_ref,
    message_id,
    cliente,
    cpf_cnpj_disparo,
    contrato,
    telefone,
    score_whatsapp,
    atraso,
    valor_atualizado,
    data_envio,
    status,
    status_entrega
  FROM public.messages_sent_records;
  
  RETURN snapshot_id;
END;
$$;