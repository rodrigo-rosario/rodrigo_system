-- Normalizar todos os nomes de clientes existentes no banco
-- Remove acentos, pontuações e converte para caixa alta (sem usar unaccent)

-- Função para normalizar texto (remove acentos manualmente, pontuações, converte para maiúscula)
CREATE OR REPLACE FUNCTION public.normalize_client_name(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
  IF input_text IS NULL OR input_text = '' THEN
    RETURN '';
  END IF;
  
  RETURN UPPER(
    TRIM(
      REGEXP_REPLACE(
        TRANSLATE(
          REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
          REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
          REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
          REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
          REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
          input_text,
          'á', 'a'), 'à', 'a'), 'ã', 'a'), 'â', 'a'), 'ä', 'a'),
          'é', 'e'), 'è', 'e'), 'ê', 'e'), 'ë', 'e'),
          'í', 'i'), 'ì', 'i'), 'î', 'i'), 'ï', 'i'),
          'ó', 'o'), 'ò', 'o'), 'õ', 'o'), 'ô', 'o'), 'ö', 'o'),
          'ú', 'u'), 'ù', 'u'), 'û', 'u'), 'ü', 'u'),
          'ç', 'c'), 'ñ', 'n'),
          'Á', 'A'), 'À', 'A'), 'Ã', 'A'), 'Â', 'A'), 'Ä', 'A'),
          'É', 'E'), 'È', 'E'), 'Ê', 'E'), 'Ë', 'E'),
          'Í', 'I'), 'Ì', 'I'), 'Î', 'I'), 'Ï', 'I'),
          'Ó', 'O'), 'Ò', 'O'), 'Õ', 'O'), 'Ô', 'O'), 'Ö', 'O'),
          'Ú', 'U'), 'Ù', 'U'), 'Û', 'U'), 'Ü', 'U'),
          'Ç', 'C'), 'Ñ', 'N'),
          ',."''`!@#$%^&*()[]{}|;:/?<>\-_+=~°ºª§¬¢£¥€¿¡',
          ''
        ),
        '\s+', ' ', 'g'
      )
    )
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Aplicar normalização em todas as tabelas
UPDATE public.imported_data_records 
SET cliente = public.normalize_client_name(cliente)
WHERE cliente IS NOT NULL AND cliente != '';

UPDATE public.messages_sent_records 
SET cliente = public.normalize_client_name(cliente)
WHERE cliente IS NOT NULL AND cliente != '';

UPDATE public.dados_historicos_detalhados 
SET cliente = public.normalize_client_name(cliente)
WHERE cliente IS NOT NULL AND cliente != '';

UPDATE public.mensagens_historicas_detalhadas 
SET cliente = public.normalize_client_name(cliente)
WHERE cliente IS NOT NULL AND cliente != '';

UPDATE public.maiores_valores_data 
SET cliente = public.normalize_client_name(cliente)
WHERE cliente IS NOT NULL AND cliente != '';

UPDATE public.maiores_valores_historico 
SET cliente = public.normalize_client_name(cliente)
WHERE cliente IS NOT NULL AND cliente != '';