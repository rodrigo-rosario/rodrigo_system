-- Verificar usuários com email @cayena.com que não têm a role cayena_user
WITH cayena_users AS (
  SELECT u.id, u.email
  FROM auth.users u
  WHERE u.email LIKE '%@cayena.com'
),
users_without_role AS (
  SELECT cu.id, cu.email
  FROM cayena_users cu
  LEFT JOIN user_roles ur ON cu.id = ur.user_id AND ur.role = 'cayena_user'
  WHERE ur.user_id IS NULL
)
INSERT INTO user_roles (user_id, role, assigned_by)
SELECT id, 'cayena_user'::app_role, id
FROM users_without_role;

-- Também atribuir a permissão view_gestao_pessoas para usuários cayena
WITH cayena_users AS (
  SELECT ur.user_id
  FROM user_roles ur
  WHERE ur.role = 'cayena_user'
),
users_without_permission AS (
  SELECT cu.user_id
  FROM cayena_users cu
  LEFT JOIN user_permissions up ON cu.user_id = up.user_id AND up.permission = 'view_gestao_pessoas'
  WHERE up.user_id IS NULL
)
INSERT INTO user_permissions (user_id, permission, granted_by)
SELECT user_id, 'view_gestao_pessoas'::system_permission, user_id
FROM users_without_permission;