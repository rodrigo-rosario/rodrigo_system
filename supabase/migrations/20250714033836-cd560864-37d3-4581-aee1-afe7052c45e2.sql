-- Limpar todas as políticas existentes e criar novas políticas simples e claras
-- para garantir que todos vejam todos os dados

-- Remover todas as políticas existentes
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados - SELECT" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados - INSERT" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados - UPDATE" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados - DELETE" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Escrita apenas para usuários autenticados - INSERT" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Escrita apenas para usuários autenticados - UPDATE" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Escrita apenas para usuários autenticados - DELETE" ON public.maiores_valores_data;
DROP POLICY IF EXISTS "Leitura pública para maiores_valores_data" ON public.maiores_valores_data;

-- Criar uma política simples que permite acesso total para todos
CREATE POLICY "Acesso completo para todos"
ON public.maiores_valores_data
FOR ALL
USING (true)
WITH CHECK (true);

-- Garantir que a tabela está com RLS habilitado
ALTER TABLE public.maiores_valores_data ENABLE ROW LEVEL SECURITY;