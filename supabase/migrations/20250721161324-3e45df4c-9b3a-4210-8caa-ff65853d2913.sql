-- Adicionar coluna messages_sent_dispatches na tabela manual_indicators
ALTER TABLE public.manual_indicators 
ADD COLUMN messages_sent_dispatches INTEGER DEFAULT 0;