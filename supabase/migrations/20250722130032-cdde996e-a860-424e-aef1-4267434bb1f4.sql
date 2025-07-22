-- Criar função para buscar estatísticas baseada nas bases importadas
CREATE OR REPLACE FUNCTION public.get_client_stats_by_cpf(cpf_search text)
 RETURNS TABLE(cpf_cnpj text, total_disparos bigint, telefones_disparos jsonb, ultimo_disparo timestamp with time zone, primeiro_disparo timestamp with time zone, cliente text)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  RETURN QUERY
  WITH bases_agrupadas AS (
    -- Combinar dados das duas tabelas de bases
    SELECT 
      TRIM(REPLACE(REPLACE(idr.cpf_cnpj_disparo, 'CPF: ', ''), 'CNPJ: ', '')) as cpf_clean,
      idr.cpf_cnpj_disparo,
      idr.cliente,
      idr.telefone,
      idr.data_envio::timestamp with time zone as data_envio,
      'imported_data' as source
    FROM public.imported_data_records idr
    WHERE TRIM(REPLACE(REPLACE(idr.cpf_cnpj_disparo, 'CPF: ', ''), 'CNPJ: ', '')) = cpf_search
    
    UNION ALL
    
    SELECT 
      TRIM(REPLACE(REPLACE(msr.cpf_cnpj_disparo, 'CPF: ', ''), 'CNPJ: ', '')) as cpf_clean,
      msr.cpf_cnpj_disparo,
      msr.cliente,
      msr.telefone,
      msr.data_envio::timestamp with time zone as data_envio,
      'messages_sent' as source
    FROM public.messages_sent_records msr
    WHERE TRIM(REPLACE(REPLACE(msr.cpf_cnpj_disparo, 'CPF: ', ''), 'CNPJ: ', '')) = cpf_search
  ),
  disparos_por_telefone AS (
    SELECT 
      ba.cpf_cnpj_disparo,
      ba.cliente,
      ba.telefone,
      COUNT(DISTINCT DATE(ba.data_envio)) as quantidade_disparos,
      MAX(ba.data_envio) as ultimo_disparo_telefone,
      MIN(ba.data_envio) as primeiro_disparo_telefone
    FROM bases_agrupadas ba
    GROUP BY ba.cpf_cnpj_disparo, ba.cliente, ba.telefone
  ),
  estatisticas AS (
    SELECT 
      dpt.cpf_cnpj_disparo,
      dpt.cliente,
      SUM(dpt.quantidade_disparos)::bigint as total_disparos,
      jsonb_agg(
        jsonb_build_object(
          'telefone', dpt.telefone,
          'quantidade', dpt.quantidade_disparos,
          'ultimo_disparo', dpt.ultimo_disparo_telefone,
          'primeiro_disparo', dpt.primeiro_disparo_telefone
        ) ORDER BY dpt.quantidade_disparos DESC
      ) as telefones_disparos,
      MAX(dpt.ultimo_disparo_telefone) as ultimo_disparo,
      MIN(dpt.primeiro_disparo_telefone) as primeiro_disparo
    FROM disparos_por_telefone dpt
    GROUP BY dpt.cpf_cnpj_disparo, dpt.cliente
  )
  SELECT 
    e.cpf_cnpj_disparo,
    e.total_disparos,
    e.telefones_disparos,
    e.ultimo_disparo,
    e.primeiro_disparo,
    e.cliente
  FROM estatisticas e;
END;
$function$