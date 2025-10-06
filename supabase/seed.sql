insert into public.role_permissions (role, permission)
values
    ('admin', 'channels.delete'),
    ('admin', 'messages.delete'),
    ('moderator', 'messages.delete');

-- Ensure default channel exists
SELECT public.ensure_default_channel();

DO $$
DECLARE
    user_id uuid;
    general_channel_id bigint;
    public_channel_id bigint;
    random_channel_id bigint;
BEGIN
    user_id := public.create_user('supabot+supaadmin@example.com');

    -- Ensure the default channel exists
    PERFORM public.ensure_default_channel();

    -- Update default channel ownership to the seed user if it exists
    UPDATE public.channels
    SET created_by = user_id
    WHERE slug = 'general';

    -- Insert additional channels if they don't exist
    INSERT INTO public.channels (slug, created_by)
    SELECT 'public', user_id
    WHERE NOT EXISTS (SELECT 1 FROM public.channels WHERE slug = 'public');

    INSERT INTO public.channels (slug, created_by)
    SELECT 'random', user_id
    WHERE NOT EXISTS (SELECT 1 FROM public.channels WHERE slug = 'random');

    -- Get the channel IDs
    SELECT id INTO general_channel_id FROM public.channels WHERE slug = 'general';
    SELECT id INTO public_channel_id FROM public.channels WHERE slug = 'public';
    SELECT id INTO random_channel_id FROM public.channels WHERE slug = 'random';

    -- Insert messages using the actual channel IDs
    IF general_channel_id IS NOT NULL THEN
        INSERT INTO public.messages (message, channel_id, user_id)
        VALUES ('Hello World 👋', general_channel_id, user_id);
    END IF;

    IF random_channel_id IS NOT NULL THEN
        INSERT INTO public.messages (message, channel_id, user_id)
        VALUES ('Perfection is attained, not when there is nothing more to add, but when there is nothing left to take away.', random_channel_id, user_id);
    END IF;
END $$;
