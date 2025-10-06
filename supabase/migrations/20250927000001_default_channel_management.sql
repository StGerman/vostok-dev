-- Migration: Ensure default channel management
-- Created: 2025-09-27

-- Function to ensure default channel exists and is properly owned
CREATE OR REPLACE FUNCTION public.ensure_default_channel()
RETURNS void AS $$
DECLARE
    first_user_id uuid;
BEGIN
  -- Only proceed if there are users and no general channel exists
  IF EXISTS (SELECT 1 FROM public.users) AND NOT EXISTS (SELECT 1 FROM public.channels WHERE slug = 'general') THEN
    -- Get the first user
    SELECT id FROM public.users ORDER BY id LIMIT 1 INTO first_user_id;

    -- Insert default channel with proper ownership
    INSERT INTO public.channels (slug, created_by)
    VALUES ('general', first_user_id);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Run the function initially
SELECT public.ensure_default_channel();

-- Modify the handle_new_user function to ensure default channel exists
-- and update its ownership when the first user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  is_admin boolean;
  user_count integer;
BEGIN
  -- Insert user profile
  INSERT INTO public.users (id, username)
  VALUES (new.id, new.email);

  -- Check if this is the first user
  SELECT count(*) FROM public.users INTO user_count;

  -- Ensure default channel exists and update ownership if this is first user
  PERFORM public.ensure_default_channel();

  -- Assign roles based on email patterns
  IF position('+supaadmin@' in new.email) > 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'admin');
  ELSIF position('+supamod@' in new.email) > 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'moderator');
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = auth, public;
