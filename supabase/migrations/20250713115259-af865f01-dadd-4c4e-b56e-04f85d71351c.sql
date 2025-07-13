-- Passo 1: Adicionar novo valor 'cayena_user' ao enum app_role
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'cayena_user';