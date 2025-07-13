-- Atualizar função current_user_has_role para suportar cayena_user corretamente
CREATE OR REPLACE FUNCTION public.current_user_has_role(_role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), _role)
$$;