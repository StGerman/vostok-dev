-- Fix default channel management to handle workspace context after workspace migration
-- Requirements: 4.3, 4.4
-- Task: 3. Add workspace_id columns and migrate data (fixing compatibility with default channel)
-- See ADR-009 for workspace context in JWT claims rationale

-- Update the ensure_default_channel function to handle workspace context
-- This overrides the function from 20250927000001_default_channel_management.sql
CREATE OR REPLACE FUNCTION public.ensure_default_channel()
RETURNS void AS $$
DECLARE
    first_user_id uuid;
    first_user_workspace_id uuid;
BEGIN
  -- Only proceed if there are users and no general channel exists
  IF EXISTS (SELECT 1 FROM public.users) AND NOT EXISTS (SELECT 1 FROM public.channels WHERE slug = 'general') THEN
    -- Get the first user
    SELECT id FROM public.users ORDER BY id LIMIT 1 INTO first_user_id;
    
    -- Get the first user's workspace
    SELECT workspace_id INTO first_user_workspace_id
    FROM public.workspace_members
    WHERE user_id = first_user_id;

    -- Insert default channel with proper ownership and workspace
    IF first_user_workspace_id IS NOT NULL THEN
      INSERT INTO public.channels (slug, created_by, workspace_id)
      VALUES ('general', first_user_id, first_user_workspace_id);
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update the handle_new_user function to create workspace and ensure default channel
-- This overrides the function from 20250927000001_default_channel_management.sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  is_admin boolean;
  user_count integer;
  new_workspace_id uuid;
BEGIN
  -- Insert user profile
  INSERT INTO public.users (id, username)
  VALUES (new.id, new.email);

  -- Create workspace for new user
  INSERT INTO public.workspaces (name, created_by)
  VALUES ('My Workspace', new.id)
  RETURNING id INTO new_workspace_id;
  
  -- Add user as workspace owner
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (new_workspace_id, new.id, 'owner');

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