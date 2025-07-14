-- Adicionar campos separados de endereço na tabela pessoas
ALTER TABLE public.pessoas 
ADD COLUMN endereco_cep TEXT,
ADD COLUMN endereco_rua TEXT,
ADD COLUMN endereco_numero TEXT,
ADD COLUMN endereco_bairro TEXT,
ADD COLUMN endereco_cidade TEXT,
ADD COLUMN endereco_estado TEXT,
ADD COLUMN endereco_pais TEXT DEFAULT 'Brasil',
ADD COLUMN endereco_complemento TEXT;