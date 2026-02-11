-- Add full_name and avatar_url to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS "full_name" TEXT,
ADD COLUMN IF NOT EXISTS "avatar_url" TEXT;

-- Update handle_new_user to include full_name from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email_mapping, preferred_language, full_name)
  VALUES (
    new.id, 
    new.raw_user_meta_data->>'username', 
    new.email, 
    'en',
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'username')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create storage bucket for avatars if it doesn't exist
-- Note: This might require manual execution in Supabase if RLS/Policies are complex
-- but standard public read is usually safer for avatars.
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
CREATE POLICY "Avatar images are publicly accessible."
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );

CREATE POLICY "Anyone can upload an avatar."
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'avatars' AND auth.uid() = (storage.foldername(name))[1]::uuid );

CREATE POLICY "Anyone can update their own avatar."
ON storage.objects FOR UPDATE
USING ( bucket_id = 'avatars' AND auth.uid() = (storage.foldername(name))[1]::uuid );
