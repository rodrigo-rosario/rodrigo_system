-- Corrigir a função get_disparos_stats_by_cpf com tipos corretos
CREATE OR REPLACE FUNCTION public.get_disparos_stats_by_cpf(cpf_search text)
 RETURNS TABLE(cpf_cnpj text, total_disparos bigint, telefones_disparos jsonb, ultimo_disparo timestamp with time zone, primeiro_disparo timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
      SUM(da.quantidade_disparos)::bigint as total_disparos,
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
$function$