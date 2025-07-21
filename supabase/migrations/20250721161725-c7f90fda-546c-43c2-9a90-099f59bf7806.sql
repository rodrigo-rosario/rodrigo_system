-- Atualizar registros existentes de manual_indicators com messages_sent_dispatches
UPDATE public.manual_indicators 
SET messages_sent_dispatches = (
  SELECT COUNT(DISTINCT cpf_cnpj_disparo)
  FROM public.imported_data_records 
  WHERE atraso = manual_indicators.days_late
)
WHERE messages_sent_dispatches IS NULL OR messages_sent_dispatches = 0;