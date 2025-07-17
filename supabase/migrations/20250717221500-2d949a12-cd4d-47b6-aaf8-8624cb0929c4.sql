-- Adicionar novos níveis de usuário ao enum user_level
ALTER TYPE public.user_level ADD VALUE 'level_1' BEFORE 'user';
ALTER TYPE public.user_level ADD VALUE 'level_2' BEFORE 'user';
ALTER TYPE public.user_level ADD VALUE 'level_3' BEFORE 'user';
ALTER TYPE public.user_level ADD VALUE 'external' BEFORE 'user';

-- Criar função para verificar nível de usuário
CREATE OR REPLACE FUNCTION public.get_user_level(_user_id UUID DEFAULT auth.uid())
RETURNS public.user_level
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_level_result public.user_level;
BEGIN
    -- Verificar se é admin/master (nível mais alto)
    IF public.has_role(_user_id, 'admin') OR public.has_role(_user_id, 'master') THEN
        RETURN 'admin';
    END IF;
    
    -- Verificar se é cayena_user (nível 3)
    IF public.has_role(_user_id, 'cayena_user') THEN
        RETURN 'level_3';
    END IF;
    
    -- Buscar nível específico na tabela user_roles
    SELECT user_level INTO user_level_result
    FROM public.user_roles
    WHERE user_id = _user_id AND user_level IS NOT NULL
    ORDER BY 
        CASE user_level
            WHEN 'level_3' THEN 1
            WHEN 'level_2' THEN 2
            WHEN 'level_1' THEN 3
            WHEN 'external' THEN 4
            ELSE 5
        END
    LIMIT 1;
    
    -- Se não encontrou nível específico, retornar 'user' como padrão
    RETURN COALESCE(user_level_result, 'user');
END;
$$;

-- Criar função para verificar permissões baseadas no nível
CREATE OR REPLACE FUNCTION public.can_access_module(_module TEXT, _user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_level_result public.user_level;
BEGIN
    user_level_result := public.get_user_level(_user_id);
    
    -- Administradores têm acesso a tudo
    IF user_level_result = 'admin' THEN
        RETURN TRUE;
    END IF;
    
    -- Níveis 1, 2 e 3 têm acesso a todos os módulos
    IF user_level_result IN ('level_1', 'level_2', 'level_3') THEN
        RETURN TRUE;
    END IF;
    
    -- Usuários externos têm acesso limitado
    IF user_level_result = 'external' THEN
        RETURN _module IN ('actions', 'strategies', 'comments');
    END IF;
    
    -- Usuários padrão têm acesso básico
    RETURN TRUE;
END;
$$;

-- Criar função para verificar permissões de escrita
CREATE OR REPLACE FUNCTION public.can_write_data(_action TEXT, _user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_level_result public.user_level;
BEGIN
    user_level_result := public.get_user_level(_user_id);
    
    -- Administradores podem tudo
    IF user_level_result = 'admin' THEN
        RETURN TRUE;
    END IF;
    
    -- Nível 3 - Usuário Avançado
    IF user_level_result = 'level_3' THEN
        RETURN _action IN ('create', 'edit_own', 'delete_own', 'import', 'approve_users');
    END IF;
    
    -- Nível 2 - Usuário Intermediário  
    IF user_level_result = 'level_2' THEN
        RETURN _action IN ('create', 'edit_own', 'delete_own', 'import');
    END IF;
    
    -- Nível 1 - Usuário Básico
    IF user_level_result = 'level_1' THEN
        RETURN _action IN ('create', 'edit_own', 'delete_own');
    END IF;
    
    -- Usuários externos
    IF user_level_result = 'external' THEN
        RETURN _action IN ('comment', 'edit_own', 'delete_own', 'create_strategy', 'create_request');
    END IF;
    
    -- Usuários padrão
    RETURN _action IN ('create', 'edit_own', 'delete_own');
END;
$$;

-- Criar função para verificar acesso a configurações
CREATE OR REPLACE FUNCTION public.can_access_settings(_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_level_result public.user_level;
BEGIN
    user_level_result := public.get_user_level(_user_id);
    
    -- Apenas admin, nível 3 e nível 2 podem acessar configurações
    RETURN user_level_result IN ('admin', 'level_3', 'level_2');
END;
$$;

-- Criar função para verificar se pode importar dados
CREATE OR REPLACE FUNCTION public.can_import_data(_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_level_result public.user_level;
BEGIN
    user_level_result := public.get_user_level(_user_id);
    
    -- Admin, nível 3 e nível 2 podem importar dados
    RETURN user_level_result IN ('admin', 'level_3', 'level_2');
END;
$$;

-- Criar função para verificar se pode aprovar usuários
CREATE OR REPLACE FUNCTION public.can_approve_users(_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_level_result public.user_level;
BEGIN
    user_level_result := public.get_user_level(_user_id);
    
    -- Admin e nível 3 podem aprovar usuários
    RETURN user_level_result IN ('admin', 'level_3');
END;
$$;

-- Criar função para verificar se pode editar dados de outros usuários
CREATE OR REPLACE FUNCTION public.can_edit_others_data(_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_level_result public.user_level;
BEGIN
    user_level_result := public.get_user_level(_user_id);
    
    -- Apenas admin pode editar dados de outros usuários
    RETURN user_level_result = 'admin';
END;
$$;