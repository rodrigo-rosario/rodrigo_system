-- Remover coluna antiga e constraint
ALTER TABLE public.user_roles DROP COLUMN role;

-- Tornar user_level obrigatório
ALTER TABLE public.user_roles ALTER COLUMN user_level SET NOT NULL;
ALTER TABLE public.user_roles ALTER COLUMN user_level SET DEFAULT 'user'::user_level;

-- Renomear coluna para role
ALTER TABLE public.user_roles RENAME COLUMN user_level TO role;

-- Recriar constraint unique
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_user_id_role_key UNIQUE(user_id, role);

-- Remover o enum antigo
DROP TYPE public.app_role;

-- Renomear o novo enum
ALTER TYPE public.user_level RENAME TO app_role;