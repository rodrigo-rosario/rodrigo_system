-- Adicionar colunas qtde_contratos e link_boleto na tabela imported_data_records
ALTER TABLE imported_data_records 
ADD COLUMN qtde_contratos INTEGER DEFAULT 1,
ADD COLUMN link_boleto TEXT DEFAULT '';

-- Criar índice para otimizar consultas por qtde_contratos e link_boleto
CREATE INDEX idx_imported_data_qtde_link ON imported_data_records(qtde_contratos, link_boleto) WHERE qtde_contratos = 1 AND link_boleto IS NOT NULL AND link_boleto != '';