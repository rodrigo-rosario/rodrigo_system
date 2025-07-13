-- Criar enum para tipos de roles
CREATE TYPE public.app_role AS ENUM ('admin', 'manager', 'user');

-- Criar tabela de roles de usuários
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Habilitar RLS na tabela user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Função security definer para verificar roles (evita recursão em RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Função para verificar se o usuário atual tem uma role específica
CREATE OR REPLACE FUNCTION public.current_user_has_role(_role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), _role)
$$;

-- Políticas RLS para user_roles
CREATE POLICY "Admins podem ver todas as roles" 
ON public.user_roles 
FOR SELECT 
USING (public.current_user_has_role('admin'));

CREATE POLICY "Usuários podem ver suas próprias roles" 
ON public.user_roles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins podem inserir roles" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (public.current_user_has_role('admin'));

CREATE POLICY "Admins podem atualizar roles" 
ON public.user_roles 
FOR UPDATE 
USING (public.current_user_has_role('admin'));

CREATE POLICY "Admins podem deletar roles" 
ON public.user_roles 
FOR DELETE 
USING (public.current_user_has_role('admin'));

-- Trigger para atualizar updated_at
CREATE TRIGGER update_user_roles_updated_at
BEFORE UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Criar o primeiro usuário admin (baseado no primeiro usuário que se registrar)
-- Esta função será executada manualmente depois que o primeiro usuário se registrar

-- Atualizar políticas da tabela profiles para admins terem acesso completo
CREATE POLICY "Admins podem ver todos os perfis" 
ON public.profiles 
FOR SELECT 
USING (public.current_user_has_role('admin'));

CREATE POLICY "Admins podem atualizar todos os perfis" 
ON public.profiles 
FOR UPDATE 
USING (public.current_user_has_role('admin'));