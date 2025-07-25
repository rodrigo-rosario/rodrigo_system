-- Habilitar RLS nas tabelas principais que não têm
ALTER TABLE public.imported_data_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages_sent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manual_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telefones_substituidos ENABLE ROW LEVEL SECURITY;

-- Criar políticas permissivas para imported_data_records
CREATE POLICY "Permitir acesso total aos dados importados"
ON public.imported_data_records
FOR ALL
USING (true)
WITH CHECK (true);

-- Criar políticas permissivas para messages_sent_records  
CREATE POLICY "Permitir acesso total às mensagens enviadas"
ON public.messages_sent_records
FOR ALL
USING (true)
WITH CHECK (true);

-- Criar políticas permissivas para manual_indicators
CREATE POLICY "Permitir acesso total aos indicadores manuais"
ON public.manual_indicators
FOR ALL
USING (true)
WITH CHECK (true);

-- Criar políticas permissivas para telefones_substituidos
CREATE POLICY "Permitir acesso total aos telefones substituídos"
ON public.telefones_substituidos
FOR ALL
USING (true)
WITH CHECK (true);