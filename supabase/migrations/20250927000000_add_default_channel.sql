-- Migration: Add default general channel
-- Created: 2025-09-27
--
-- Note: This migration only creates the general channel if there are existing users.
-- If no users exist yet, the channel will be created by the updated handle_new_user function.

DO $$
DECLARE
    first_user_id uuid;
BEGIN
    -- Only create the channel if users exist and the channel doesn't exist
    IF EXISTS (SELECT 1 FROM public.users) AND NOT EXISTS (SELECT 1 FROM public.channels WHERE slug = 'general') THEN
        -- Get the first user to own the channel
        SELECT id FROM public.users ORDER BY id LIMIT 1 INTO first_user_id;

        -- Insert default channel
        INSERT INTO public.channels (slug, created_by)
        VALUES ('general', first_user_id);
    END IF;
END $$;

-- Add a comment to the channel
COMMENT ON TABLE public.channels IS 'Topics and groups. The general channel is the default channel for all users.';
