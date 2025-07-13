-- Criar enum para permissões específicas do sistema
CREATE TYPE public.system_permission AS ENUM (
  'import_data',
  'import_manual_data', 
  'hygiene',
  'delete_strategies',
  'delete_templates',
  'update_date',
  'clear_data'
);

-- Criar tabela para permissões específicas dos usuários
CREATE TABLE public.user_permissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  permission system_permission NOT NULL,
  granted_by UUID,
  granted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, permission)
);

-- Habilitar RLS
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para user_permissions
CREATE POLICY "Admins podem ver todas as permissões específicas"
  ON public.user_permissions
  FOR SELECT
  USING (current_user_has_role('admin'));

CREATE POLICY "Admins podem inserir permissões específicas"
  ON public.user_permissions
  FOR INSERT
  WITH CHECK (current_user_has_role('admin'));

CREATE POLICY "Admins podem atualizar permissões específicas"
  ON public.user_permissions
  FOR UPDATE
  USING (current_user_has_role('admin'));

CREATE POLICY "Admins podem deletar permissões específicas"
  ON public.user_permissions
  FOR DELETE
  USING (current_user_has_role('admin'));

CREATE POLICY "Usuários podem ver suas próprias permissões específicas"
  ON public.user_permissions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_user_permissions_updated_at
  BEFORE UPDATE ON public.user_permissions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Função para verificar se usuário tem permissão específica
CREATE OR REPLACE FUNCTION public.user_has_permission(
  _user_id UUID,
  _permission system_permission
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_permissions
    WHERE user_id = _user_id
      AND permission = _permission
  )
$$;

-- Função para verificar se usuário atual tem permissão específica
CREATE OR REPLACE FUNCTION public.current_user_has_permission(_permission system_permission)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT public.user_has_permission(auth.uid(), _permission)
$$;