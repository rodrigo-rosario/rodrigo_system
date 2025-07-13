-- Criar tabela para cadastro manual de indicadores
CREATE TABLE public.manual_indicators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  days_late INTEGER NOT NULL,
  messages_sent INTEGER NOT NULL DEFAULT 0,
  messages_delivered INTEGER NOT NULL DEFAULT 0,
  messages_read INTEGER NOT NULL DEFAULT 0,
  messages_error INTEGER NOT NULL DEFAULT 0,
  button_clicks TEXT[] DEFAULT '{}',
  source TEXT DEFAULT 'manual',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Constraint para evitar duplicatas por data e dias de atraso
  UNIQUE(date, days_late)
);

-- Enable Row Level Security
ALTER TABLE public.manual_indicators ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS (permitir todas as operações por enquanto)
CREATE POLICY "Enable all operations for manual_indicators"
ON public.manual_indicators
FOR ALL
USING (true)
WITH CHECK (true);

-- Criar função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para updated_at
CREATE TRIGGER update_manual_indicators_updated_at
BEFORE UPDATE ON public.manual_indicators
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Adicionar índices para melhor performance
CREATE INDEX idx_manual_indicators_date ON public.manual_indicators(date);
CREATE INDEX idx_manual_indicators_days_late ON public.manual_indicators(days_late);
CREATE INDEX idx_manual_indicators_date_days ON public.manual_indicators(date, days_late);