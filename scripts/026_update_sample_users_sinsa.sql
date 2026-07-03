-- Changed user_profiles to profiles (correct table name)
-- Update sample users with SINSA email domain

-- Update existing users to use SINSA email domain
UPDATE auth.users
SET email = REPLACE(email, '@lacolonia.com', '@sinsa.com.ni')
WHERE email LIKE '%@lacolonia.com%';

UPDATE profiles
SET email = REPLACE(email, '@lacolonia.com', '@sinsa.com.ni')
WHERE email LIKE '%@lacolonia.com%';

-- Update specific demo users
UPDATE profiles
SET email = 'admin@sinsa.com.ni'
WHERE email = 'admin@lacolonia.com.ni';

UPDATE profiles
SET email = 'esteli@sinsa.com.ni'
WHERE email = 'esteli@lacolonia.com';

UPDATE profiles
SET email = 'leon@sinsa.com.ni'
WHERE email = 'leon@lacolonia.com';

UPDATE profiles
SET email = 'matagalpa@sinsa.com.ni'
WHERE email = 'matagalpa@lacolonia.com';
