-- Enable pgcrypto for hashing if not enabled (though we might handle hashing in app or edge function, checking DB support is good)
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Add recovery_codes to profiles
ALTER TABLE "profiles" 
ADD COLUMN IF NOT EXISTS "recovery_codes" TEXT[] DEFAULT '{}';

-- Trigger to keep email_mapping in sync with auth.users
CREATE OR REPLACE FUNCTION public.handle_user_email_update()
RETURNS trigger AS $$
BEGIN
  UPDATE public.profiles
  SET email_mapping = new.email,
      updated_at = NOW()
  WHERE id = new.id;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists to avoid duplication
DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;

CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_user_email_update();
