-- Criar tabela de logs do sistema
CREATE TABLE public.system_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  description TEXT,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS na tabela system_logs
ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para system_logs (apenas admins e super admins podem ver todos os logs)
CREATE POLICY "Admins e Super Admins podem ver todos os logs" 
ON public.system_logs 
FOR SELECT 
USING (public.current_user_has_role('admin') OR public.current_user_has_role('master'));

-- Política para permitir inserção de logs (todos os usuários autenticados podem criar logs de suas próprias ações)
CREATE POLICY "Usuários podem criar logs de suas ações" 
ON public.system_logs 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Criar índices para performance
CREATE INDEX idx_system_logs_user_id ON public.system_logs(user_id);
CREATE INDEX idx_system_logs_action ON public.system_logs(action);
CREATE INDEX idx_system_logs_created_at ON public.system_logs(created_at DESC);

-- Função para registrar ações do sistema
CREATE OR REPLACE FUNCTION public.log_system_action(
  _action TEXT,
  _description TEXT DEFAULT NULL,
  _details JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO public.system_logs (
    user_id,
    action,
    description,
    details
  ) VALUES (
    auth.uid(),
    _action,
    _description,
    _details
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

-- Função para buscar logs com informações do usuário (apenas para admins)
CREATE OR REPLACE FUNCTION public.get_system_logs(
  _limit INTEGER DEFAULT 100,
  _offset INTEGER DEFAULT 0,
  _action_filter TEXT DEFAULT NULL,
  _user_filter UUID DEFAULT NULL,
  _date_from TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  _date_to TIMESTAMP WITH TIME ZONE DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  user_name TEXT,
  user_email TEXT,
  action TEXT,
  description TEXT,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verificar se o usuário atual é admin ou super admin
  IF NOT (public.current_user_has_role('admin') OR public.current_user_has_role('master')) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem ver os logs';
  END IF;

  RETURN QUERY
  SELECT 
    sl.id,
    sl.user_id,
    COALESCE(p.full_name, 'Usuário sem nome') as user_name,
    au.email::TEXT as user_email,
    sl.action,
    sl.description,
    sl.details,
    sl.created_at
  FROM public.system_logs sl
  LEFT JOIN auth.users au ON sl.user_id = au.id
  LEFT JOIN public.profiles p ON sl.user_id = p.user_id
  WHERE 
    (_action_filter IS NULL OR sl.action ILIKE '%' || _action_filter || '%')
    AND (_user_filter IS NULL OR sl.user_id = _user_filter)
    AND (_date_from IS NULL OR sl.created_at >= _date_from)
    AND (_date_to IS NULL OR sl.created_at <= _date_to)
  ORDER BY sl.created_at DESC
  LIMIT _limit
  OFFSET _offset;
END;
$$;