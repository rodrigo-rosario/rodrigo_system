-- Permitir visualização para usuários não autenticados também
-- Atualizar políticas para permitir acesso público de leitura

-- Para maiores_valores_data - permitir leitura pública
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados - SELECT" ON public.maiores_valores_data;
CREATE POLICY "Leitura pública para maiores_valores_data"
ON public.maiores_valores_data
FOR SELECT
USING (true);

-- Manter restrições de escrita apenas para usuários autenticados
CREATE POLICY "Escrita apenas para usuários autenticados - INSERT"
ON public.maiores_valores_data
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Escrita apenas para usuários autenticados - UPDATE"
ON public.maiores_valores_data
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Escrita apenas para usuários autenticados - DELETE"
ON public.maiores_valores_data
FOR DELETE
TO authenticated
USING (true);

-- Para maiores_valores_historico - permitir leitura pública
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.maiores_valores_historico;
CREATE POLICY "Leitura pública para maiores_valores_historico"
ON public.maiores_valores_historico
FOR SELECT
USING (true);

CREATE POLICY "Escrita apenas para usuários autenticados - historico"
ON public.maiores_valores_historico
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Para maiores_valores_consolidado - permitir leitura pública
DROP POLICY IF EXISTS "Acesso total para todos os usuários autenticados" ON public.maiores_valores_consolidado;
CREATE POLICY "Leitura pública para maiores_valores_consolidado"
ON public.maiores_valores_consolidado
FOR SELECT
USING (true);

CREATE POLICY "Escrita apenas para usuários autenticados - consolidado"
ON public.maiores_valores_consolidado
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Para manual_indicators - permitir leitura pública
DROP POLICY IF EXISTS "Todos os usuários autenticados podem ver manual_indicators" ON public.manual_indicators;
CREATE POLICY "Leitura pública para manual_indicators"
ON public.manual_indicators
FOR SELECT
USING (true);

CREATE POLICY "Escrita apenas para usuários autenticados - manual_indicators"
ON public.manual_indicators
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);