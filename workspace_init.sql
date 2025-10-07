-- Enhanced handle_new_user function that creates default workspace data
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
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
  
  -- Create workspace for new user
  INSERT INTO public.workspaces (name, created_by)
  VALUES ('My Workspace', new.id)
  RETURNING id INTO new_workspace_id;
  
  -- Add user as workspace owner
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (new_workspace_id, new.id, 'owner');
  
  -- Create default channels for the new workspace
  INSERT INTO public.channels (slug, created_by, workspace_id)
  VALUES ('general', new.id, new_workspace_id)
  RETURNING id INTO general_channel_id;
  
  INSERT INTO public.channels (slug, created_by, workspace_id)
  VALUES ('random', new.id, new_workspace_id)
  RETURNING id INTO random_channel_id;
  
  INSERT INTO public.channels (slug, created_by, workspace_id)
  VALUES ('announcements', new.id, new_workspace_id)
  RETURNING id INTO announcements_channel_id;
  
  -- Create welcome messages for default channels
  INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
  VALUES (
    'Welcome to your workspace! 👋 This is the general channel where you can chat with your team.',
    general_channel_id,
    new.id,
    new_workspace_id
  );
  
  INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
  VALUES (
    'This is the random channel for casual conversations, fun topics, and anything that doesn''t fit elsewhere! 🎲',
    random_channel_id,
    new.id,
    new_workspace_id
  );
  
  INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
  VALUES (
    'This channel is for important announcements and updates. 📢 Keep it professional and relevant!',
    announcements_channel_id,
    new.id,
    new_workspace_id
  );
  
  -- Handle admin roles (existing logic)
  SELECT count(*) = 1 FROM auth.users INTO is_admin;
  
  IF position('+supaadmin@' in new.email) > 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'admin');
  ELSIF position('+supamod@' in new.email) > 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'moderator');
  END IF;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = auth, public;