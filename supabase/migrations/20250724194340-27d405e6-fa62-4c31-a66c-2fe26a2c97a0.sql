-- Limpar vírgulas dos nomes de clientes em todas as tabelas existentes

-- Atualizar tabela imported_data_records
UPDATE public.imported_data_records 
SET cliente = REPLACE(cliente, ',', '')
WHERE cliente LIKE '%,%';

-- Atualizar tabela messages_sent_records
UPDATE public.messages_sent_records 
SET cliente = REPLACE(cliente, ',', '')
WHERE cliente LIKE '%,%';

-- Atualizar tabela dados_historicos_detalhados
UPDATE public.dados_historicos_detalhados 
SET cliente = REPLACE(cliente, ',', '')
WHERE cliente LIKE '%,%';

-- Atualizar tabela mensagens_historicas_detalhadas
UPDATE public.mensagens_historicas_detalhadas 
SET cliente = REPLACE(cliente, ',', '')
WHERE cliente LIKE '%,%';

-- Atualizar tabela maiores_valores_data
UPDATE public.maiores_valores_data 
SET cliente = REPLACE(cliente, ',', '')
WHERE cliente LIKE '%,%';

-- Atualizar tabela maiores_valores_historico
UPDATE public.maiores_valores_historico 
SET cliente = REPLACE(cliente, ',', '')
WHERE cliente LIKE '%,%';