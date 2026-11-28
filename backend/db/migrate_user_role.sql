-- Add 'user' role to admins table constraint
ALTER TABLE admins DROP CONSTRAINT IF EXISTS admins_role_check;
ALTER TABLE admins ADD CONSTRAINT admins_role_check
  CHECK (role IN ('superadmin', 'admin', 'viewer', 'user'));
