-- Adicionar nova permissão 'maiores_valores_acesso' ao enum system_permission
ALTER TYPE system_permission ADD VALUE IF NOT EXISTS 'maiores_valores_acesso';