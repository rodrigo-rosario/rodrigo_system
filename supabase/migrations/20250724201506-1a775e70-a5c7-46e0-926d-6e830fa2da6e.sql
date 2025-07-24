-- Normalizar todos os nomes de clientes existentes no banco
-- Remove acentos, pontuações e converte para caixa alta

-- Função para normalizar texto simplificada
CREATE OR REPLACE FUNCTION public.normalize_client_name(input_text TEXT)
RETURNS TEXT AS $$
DECLARE
  result TEXT;
BEGIN
  IF input_text IS NULL OR input_text = '' THEN
    RETURN '';
  END IF;
  
  -- Remove acentos mais comuns
  result := input_text;
  result := REPLACE(result, 'á', 'a');
  result := REPLACE(result, 'à', 'a');
  result := REPLACE(result, 'ã', 'a');
  result := REPLACE(result, 'â', 'a');
  result := REPLACE(result, 'ä', 'a');
  result := REPLACE(result, 'é', 'e');
  result := REPLACE(result, 'è', 'e');
  result := REPLACE(result, 'ê', 'e');
  result := REPLACE(result, 'ë', 'e');
  result := REPLACE(result, 'í', 'i');
  result := REPLACE(result, 'ì', 'i');
  result := REPLACE(result, 'î', 'i');
  result := REPLACE(result, 'ï', 'i');
  result := REPLACE(result, 'ó', 'o');
  result := REPLACE(result, 'ò', 'o');
  result := REPLACE(result, 'õ', 'o');
  result := REPLACE(result, 'ô', 'o');
  result := REPLACE(result, 'ö', 'o');
  result := REPLACE(result, 'ú', 'u');
  result := REPLACE(result, 'ù', 'u');
  result := REPLACE(result, 'û', 'u');
  result := REPLACE(result, 'ü', 'u');
  result := REPLACE(result, 'ç', 'c');
  result := REPLACE(result, 'ñ', 'n');
  
  -- Maiúsculas
  result := REPLACE(result, 'Á', 'A');
  result := REPLACE(result, 'À', 'A');
  result := REPLACE(result, 'Ã', 'A');
  result := REPLACE(result, 'Â', 'A');
  result := REPLACE(result, 'Ä', 'A');
  result := REPLACE(result, 'É', 'E');
  result := REPLACE(result, 'È', 'E');
  result := REPLACE(result, 'Ê', 'E');
  result := REPLACE(result, 'Ë', 'E');
  result := REPLACE(result, 'Í', 'I');
  result := REPLACE(result, 'Ì', 'I');
  result := REPLACE(result, 'Î', 'I');
  result := REPLACE(result, 'Ï', 'I');
  result := REPLACE(result, 'Ó', 'O');
  result := REPLACE(result, 'Ò', 'O');
  result := REPLACE(result, 'Õ', 'O');
  result := REPLACE(result, 'Ô', 'O');
  result := REPLACE(result, 'Ö', 'O');
  result := REPLACE(result, 'Ú', 'U');
  result := REPLACE(result, 'Ù', 'U');
  result := REPLACE(result, 'Û', 'U');
  result := REPLACE(result, 'Ü', 'U');
  result := REPLACE(result, 'Ç', 'C');
  result := REPLACE(result, 'Ñ', 'N');
  
  -- Remove pontuações
  result := REGEXP_REPLACE(result, '[,."\''`!@#$%^&*()[\]{}|;:/?<>\-_+=~°ºª§¬¢£¥€¿¡]', '', 'g');
  
  -- Remove espaços duplicados
  result := REGEXP_REPLACE(result, '\s+', ' ', 'g');
  
  -- Converte para maiúscula e remove espaços das bordas
  result := UPPER(TRIM(result));
  
  RETURN result;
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