-- Adicionar status de aprovação de usuários
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS user_status TEXT DEFAULT 'pending';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Criar tabela de solicitações de acesso
CREATE TABLE IF NOT EXISTS public.access_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    requested_permission TEXT NOT NULL,
    requested_level TEXT,
    reason TEXT,
    status TEXT DEFAULT 'pending',
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    review_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Habilitar RLS na tabela de solicitações
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;

-- Políticas para access_requests
CREATE POLICY "Usuários podem ver suas próprias solicitações"
ON public.access_requests FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar solicitações"
ON public.access_requests FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins e Nível 3 podem ver todas as solicitações"
ON public.access_requests FOR SELECT
USING (public.can_approve_users());

CREATE POLICY "Admins e Nível 3 podem atualizar solicitações"
ON public.access_requests FOR UPDATE
USING (public.can_approve_users());

-- Criar trigger para atualizar updated_at
CREATE TRIGGER update_access_requests_updated_at
BEFORE UPDATE ON public.access_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Função para aprovar usuário
CREATE OR REPLACE FUNCTION public.approve_user(_user_id UUID, _level TEXT DEFAULT 'level_1')
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Verificar se o usuário atual pode aprovar
    IF NOT public.can_approve_users() THEN
        RAISE EXCEPTION 'Apenas administradores e usuários nível 3 podem aprovar usuários';
    END IF;
    
    -- Atualizar o status do usuário
    UPDATE public.profiles
    SET 
        user_status = 'approved',
        approved_by = auth.uid(),
        approved_at = now(),
        updated_at = now()
    WHERE user_id = _user_id;
    
    -- Atribuir nível de acesso
    INSERT INTO public.user_roles (user_id, role, user_level, assigned_by)
    VALUES (_user_id, 'user', _level::public.user_level, auth.uid())
    ON CONFLICT (user_id, role) DO UPDATE SET
        user_level = _level::public.user_level,
        assigned_by = auth.uid(),
        updated_at = now();
    
    -- Log da ação
    INSERT INTO public.system_logs (user_id, action, description)
    VALUES (auth.uid(), 'USER_APPROVED', 'Usuário aprovado com nível: ' || _level);
    
    RETURN TRUE;
END;
$$;

-- Função para rejeitar usuário
CREATE OR REPLACE FUNCTION public.reject_user(_user_id UUID, _reason TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Verificar se o usuário atual pode rejeitar
    IF NOT public.can_approve_users() THEN
        RAISE EXCEPTION 'Apenas administradores e usuários nível 3 podem rejeitar usuários';
    END IF;
    
    -- Atualizar o status do usuário
    UPDATE public.profiles
    SET 
        user_status = 'rejected',
        rejection_reason = _reason,
        approved_by = auth.uid(),
        approved_at = now(),
        updated_at = now()
    WHERE user_id = _user_id;
    
    -- Log da ação
    INSERT INTO public.system_logs (user_id, action, description)
    VALUES (auth.uid(), 'USER_REJECTED', 'Usuário rejeitado. Motivo: ' || _reason);
    
    RETURN TRUE;
END;
$$;

-- Função para solicitar acesso
CREATE OR REPLACE FUNCTION public.request_access(_permission TEXT, _level TEXT DEFAULT NULL, _reason TEXT DEFAULT NULL)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    request_id UUID;
BEGIN
    -- Verificar se já existe uma solicitação pendente
    IF EXISTS (
        SELECT 1 FROM public.access_requests 
        WHERE user_id = auth.uid() 
        AND requested_permission = _permission 
        AND status = 'pending'
    ) THEN
        RAISE EXCEPTION 'Você já possui uma solicitação pendente para esta permissão';
    END IF;
    
    -- Criar nova solicitação
    INSERT INTO public.access_requests (user_id, requested_permission, requested_level, reason)
    VALUES (auth.uid(), _permission, _level, _reason)
    RETURNING id INTO request_id;
    
    -- Log da ação
    INSERT INTO public.system_logs (user_id, action, description)
    VALUES (auth.uid(), 'ACCESS_REQUESTED', 'Solicitação de acesso: ' || _permission);
    
    RETURN request_id;
END;
$$;

-- Função para verificar se usuário está aprovado
CREATE OR REPLACE FUNCTION public.is_user_approved(_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_status_result TEXT;
BEGIN
    SELECT user_status INTO user_status_result
    FROM public.profiles
    WHERE user_id = _user_id;
    
    RETURN COALESCE(user_status_result, 'pending') = 'approved';
END;
$$;

-- Função para buscar usuários pendentes
CREATE OR REPLACE FUNCTION public.get_pending_users()
RETURNS TABLE (
    user_id UUID,
    email TEXT,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE,
    user_status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Verificar se o usuário atual pode ver usuários pendentes
    IF NOT public.can_approve_users() THEN
        RAISE EXCEPTION 'Apenas administradores e usuários nível 3 podem ver usuários pendentes';
    END IF;
    
    RETURN QUERY
    SELECT 
        au.id as user_id,
        au.email::TEXT,
        p.full_name,
        p.avatar_url,
        au.created_at,
        COALESCE(p.user_status, 'pending') as user_status
    FROM auth.users au
    LEFT JOIN public.profiles p ON au.id = p.user_id
    WHERE COALESCE(p.user_status, 'pending') = 'pending'
    ORDER BY au.created_at DESC;
END;
$$;