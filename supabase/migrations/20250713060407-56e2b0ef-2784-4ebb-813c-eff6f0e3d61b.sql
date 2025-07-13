-- Criar novo enum com os níveis atualizados
CREATE TYPE public.user_level AS ENUM ('super_admin', 'admin', 'user', 'guest');

-- Adicionar nova coluna com o novo enum
ALTER TABLE public.user_roles ADD COLUMN user_level user_level;

-- Migrar dados existentes
UPDATE public.user_roles SET user_level = 
  CASE 
    WHEN role = 'master' THEN 'super_admin'::user_level
    WHEN role = 'admin' THEN 'admin'::user_level
    WHEN role = 'manager' THEN 'user'::user_level
    WHEN role = 'user' THEN 'user'::user_level
  END;

-- Verificar se todos os dados foram migrados
SELECT role, user_level, COUNT(*) FROM public.user_roles GROUP BY role, user_level;