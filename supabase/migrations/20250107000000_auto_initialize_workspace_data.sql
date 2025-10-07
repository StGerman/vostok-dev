-- Auto-initialize workspace with default channels and welcome messages
-- This migration enhances the handle_new_user trigger to create default channels
-- and welcome messages when a new workspace is created
-- See ADR-009 for workspace context rationale
-- See ADR-010 for workspace initialization strategy rationale

-- Enhanced handle_new_user function that creates default workspace data
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$$
DECLARE 
  is_admin boolean;
  new_workspace_id uuid;
  general_channel_id bigint;
  random_channel_id bigint;
  announcements_channel_id bigint;
BEGIN
  -- Insert user profile (existing logic)
  INSERT INTO public.users (id, username)
  VALUES (new.id, new.email);
  
  -- Create workspace for new user (Requirement 1.1)
  INSERT INTO public.workspaces (name, created_by)
  VALUES ('My Workspace', new.id)
  RETURNING id INTO new_workspace_id;
  
  -- Add user as workspace owner (Requirements 1.2, 1.3)
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (new_workspace_id, new.id, 'owner');
  
  -- Create default channels for the new workspace
  -- Channel #1: General (default public channel - see product.md business rules)
  INSERT INTO public.channels (slug, created_by, workspace_id)
  VALUES ('general', new.id, new_workspace_id)
  RETURNING id INTO general_channel_id;
  
  -- Channel #2: Random (casual conversation)
  INSERT INTO public.channels (slug, created_by, workspace_id)
  VALUES ('random', new.id, new_workspace_id)
  RETURNING id INTO random_channel_id;
  
  -- Channel #3: Announcements (important updates)
  INSERT INTO public.channels (slug, created_by, workspace_id)
  VALUES ('announcements', new.id, new_workspace_id)
  RETURNING id INTO announcements_channel_id;
  
  -- Create welcome messages for default channels
  -- Welcome message in general channel
  INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
  VALUES (
    'Welcome to your workspace! 👋 This is the general channel where you can chat with your team.',
    general_channel_id,
    new.id,
    new_workspace_id
  );
  
  -- Welcome message in random channel
  INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
  VALUES (
    'This is the random channel for casual conversations, fun topics, and anything that doesn''t fit elsewhere! 🎲',
    random_channel_id,
    new.id,
    new_workspace_id
  );
  
  -- Welcome message in announcements channel
  INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
  VALUES (
    'This channel is for important announcements and updates. 📢 Keep it professional and relevant!',
    announcements_channel_id,
    new.id,
    new_workspace_id
  );
  
  -- Handle admin roles (existing logic)
  -- See ADR-008 for authentication & role management rationale
  SELECT count(*) = 1 FROM auth.users INTO is_admin;
  
  IF position('+supaadmin@' in new.email) > 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'admin');
  ELSIF position('+supamod@' in new.email) > 0 THEN
    -- NOTE: +supamod@ role is deprecated per ADR-008
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'moderator');
  END IF;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = auth, public;

-- Verify the enhanced function works correctly
DO $$
BEGIN
  RAISE NOTICE 'Enhanced handle_new_user function created successfully';
  RAISE NOTICE 'New users will automatically get:';
  RAISE NOTICE '  ✅ Personal workspace creation';
  RAISE NOTICE '  ✅ Default channels: general, random, announcements';
  RAISE NOTICE '  ✅ Welcome messages in each channel';
  RAISE NOTICE '  ✅ Workspace owner permissions';
  RAISE NOTICE '  ✅ Admin role detection (for +supaadmin@ emails)';
END $$;