-- Normalizar todos os nomes de clientes existentes no banco
-- Remove acentos, pontuações e converte para caixa alta

-- Função para normalizar texto (remove acentos, pontuações, converte para maiúscula)
CREATE OR REPLACE FUNCTION public.normalize_client_name(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
  IF input_text IS NULL OR input_text = '' THEN
    RETURN '';
  END IF;
  
  RETURN UPPER(
    REGEXP_REPLACE(
      TRANSLATE(
        UNACCENT(input_text),
        ',."''`!@#$%^&*()[]{}|;:/?<>\-_+=~',
        ''
      ),
      '\s+', ' ', 'g'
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