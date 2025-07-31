-- Adicionar constraint única para permitir upsert na tabela manual_indicators
-- Isso permite substituir registros existentes com mesma data e dias de atraso
ALTER TABLE public.manual_indicators 
ADD CONSTRAINT manual_indicators_date_days_late_unique 
UNIQUE (date, days_late);