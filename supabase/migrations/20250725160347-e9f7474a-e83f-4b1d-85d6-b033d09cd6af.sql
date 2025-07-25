-- Tabela para registrar consentimentos LGPD
CREATE TABLE public.lgpd_consents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  consent_type TEXT NOT NULL, -- 'data_processing', 'marketing', 'communication'
  purpose TEXT NOT NULL, -- finalidade específica do tratamento
  consented BOOLEAN NOT NULL DEFAULT false,
  consent_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  revoked_date TIMESTAMP WITH TIME ZONE,
  ip_address INET,
  user_agent TEXT,
  context TEXT, -- onde o consentimento foi dado (importação, cadastro, etc)
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela para logs de ações LGPD
CREATE TABLE public.lgpd_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  data_subject_email TEXT, -- email do titular dos dados
  data_subject_cpf TEXT, -- CPF do titular dos dados (se aplicável)
  action_type TEXT NOT NULL, -- 'consent_given', 'consent_revoked', 'data_accessed', 'data_exported', 'data_deleted', 'data_corrected', 'deletion_requested', 'correction_requested'
  description TEXT NOT NULL,
  table_affected TEXT, -- qual tabela foi afetada
  record_id UUID, -- ID do registro afetado
  old_values JSONB, -- valores antigos (para correções)
  new_values JSONB, -- novos valores (para correções)
  metadata JSONB, -- metadados adicionais
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Tabela para solicitações de direitos LGPD
CREATE TABLE public.lgpd_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_cpf TEXT,
  request_type TEXT NOT NULL, -- 'deletion', 'correction', 'export', 'access'
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'in_progress', 'completed', 'rejected'
  requested_data JSONB, -- dados específicos solicitados para correção/acesso
  justification TEXT, -- justificativa em caso de rejeição
  processed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE -- prazo legal para resposta
);

-- Enable RLS nas tabelas
ALTER TABLE public.lgpd_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lgpd_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lgpd_requests ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para lgpd_consents
CREATE POLICY "Usuários podem ver seus próprios consentimentos"
ON public.lgpd_consents FOR SELECT
USING (auth.uid() = user_id OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Usuários podem inserir seus próprios consentimentos"
ON public.lgpd_consents FOR INSERT
WITH CHECK (auth.uid() = user_id OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Usuários podem atualizar seus próprios consentimentos"
ON public.lgpd_consents FOR UPDATE
USING (auth.uid() = user_id OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Admins podem ver todos os consentimentos"
ON public.lgpd_consents FOR ALL
USING (public.current_user_has_role('admin') OR public.current_user_has_role('master'));

-- Políticas RLS para lgpd_logs
CREATE POLICY "Apenas admins podem ver logs LGPD"
ON public.lgpd_logs FOR SELECT
USING (public.current_user_has_role('admin') OR public.current_user_has_role('master') OR public.current_user_has_role('cayena_user'));

CREATE POLICY "Sistema pode inserir logs LGPD"
ON public.lgpd_logs FOR INSERT
WITH CHECK (true);

-- Políticas RLS para lgpd_requests
CREATE POLICY "Usuários podem ver suas próprias solicitações"
ON public.lgpd_requests FOR SELECT
USING (requester_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Qualquer um pode inserir solicitações"
ON public.lgpd_requests FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins podem ver e gerenciar todas as solicitações"
ON public.lgpd_requests FOR ALL
USING (public.current_user_has_role('admin') OR public.current_user_has_role('master') OR public.current_user_has_role('cayena_user'));

-- Função para registrar logs LGPD
CREATE OR REPLACE FUNCTION public.log_lgpd_action(
  _data_subject_email TEXT,
  _data_subject_cpf TEXT DEFAULT NULL,
  _action_type TEXT,
  _description TEXT,
  _table_affected TEXT DEFAULT NULL,
  _record_id UUID DEFAULT NULL,
  _old_values JSONB DEFAULT NULL,
  _new_values JSONB DEFAULT NULL,
  _metadata JSONB DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO public.lgpd_logs (
    user_id,
    data_subject_email,
    data_subject_cpf,
    action_type,
    description,
    table_affected,
    record_id,
    old_values,
    new_values,
    metadata,
    created_by
  ) VALUES (
    auth.uid(),
    _data_subject_email,
    _data_subject_cpf,
    _action_type,
    _description,
    _table_affected,
    _record_id,
    _old_values,
    _new_values,
    _metadata,
    auth.uid()
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_lgpd_consents_updated_at
  BEFORE UPDATE ON public.lgpd_consents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lgpd_requests_updated_at
  BEFORE UPDATE ON public.lgpd_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();