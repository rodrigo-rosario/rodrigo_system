-- Primeiro, vou atualizar os dados existentes para usar os novos nomes
UPDATE public.user_roles SET role = 'super_admin'::text::app_role WHERE role = 'master'::text::app_role;

-- Verificar se a atualização funcionou
SELECT role, COUNT(*) FROM public.user_roles GROUP BY role;