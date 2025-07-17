-- Aprovar o Paulo Brenner automaticamente
UPDATE public.profiles 
SET 
  user_status = 'approved',
  approved_by = (SELECT id FROM auth.users WHERE email = 'paulo.souza@cayena.com'),
  approved_at = now(),
  updated_at = now()
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'paulo.souza@cayena.com');