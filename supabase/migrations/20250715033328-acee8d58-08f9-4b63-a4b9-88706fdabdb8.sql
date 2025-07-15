-- Adicionar campos de autor aos comentários do histórico de maiores valores
ALTER TABLE public.maiores_valores_historico 
ADD COLUMN author_id UUID REFERENCES auth.users(id),
ADD COLUMN author_name TEXT,
ADD COLUMN author_avatar TEXT;

-- Atualizar registros existentes com informações do criador
UPDATE public.maiores_valores_historico 
SET 
  author_id = created_by,
  author_name = COALESCE(p.full_name, au.email),
  author_avatar = p.avatar_url
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.user_id
WHERE public.maiores_valores_historico.created_by = au.id
  AND public.maiores_valores_historico.author_id IS NULL;