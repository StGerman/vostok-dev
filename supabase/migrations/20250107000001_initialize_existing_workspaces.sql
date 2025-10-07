-- Initialize existing workspaces with default channels and messages
-- This migration adds default channels to any existing workspaces that don't have them
-- See ADR-009 for workspace context rationale
-- See ADR-010 for workspace initialization strategy rationale

-- Helper function to initialize a workspace with default channels
CREATE OR REPLACE FUNCTION public.initialize_workspace_defaults(
  target_workspace_id uuid,
  workspace_owner_id uuid
)
RETURNS void AS $$
DECLARE
  general_channel_id bigint;
  random_channel_id bigint;
  announcements_channel_id bigint;
  channel_count integer;
BEGIN
  -- Check if workspace already has channels
  SELECT COUNT(*) INTO channel_count
  FROM public.channels
  WHERE workspace_id = target_workspace_id;
  
  -- Only initialize if workspace has no channels
  IF channel_count = 0 THEN
    -- Create default channels (unique per workspace)
    INSERT INTO public.channels (slug, created_by, workspace_id)
    VALUES ('general', workspace_owner_id, target_workspace_id)
    RETURNING id INTO general_channel_id;
    
    INSERT INTO public.channels (slug, created_by, workspace_id)
    VALUES ('random', workspace_owner_id, target_workspace_id)
    RETURNING id INTO random_channel_id;
    
    INSERT INTO public.channels (slug, created_by, workspace_id)
    VALUES ('announcements', workspace_owner_id, target_workspace_id)
    RETURNING id INTO announcements_channel_id;
    
    -- Create welcome messages
    INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
    VALUES (
      'Welcome to your workspace! 👋 This is the general channel where you can chat with your team.',
      general_channel_id,
      workspace_owner_id,
      target_workspace_id
    );
    
    INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
    VALUES (
      'This is the random channel for casual conversations, fun topics, and anything that doesn''t fit elsewhere! 🎲',
      random_channel_id,
      workspace_owner_id,
      target_workspace_id
    );
    
    INSERT INTO public.messages (message, channel_id, user_id, workspace_id)
    VALUES (
      'This channel is for important announcements and updates. 📢 Keep it professional and relevant!',
      announcements_channel_id,
      workspace_owner_id,
      target_workspace_id
    );
    
    RAISE NOTICE 'Initialized workspace % with default channels and messages', target_workspace_id;
  ELSE
    RAISE NOTICE 'Workspace % already has % channels, skipping initialization', target_workspace_id, channel_count;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Initialize all existing workspaces that don't have channels
DO $$
DECLARE
  workspace_record RECORD;
  initialized_count integer := 0;
BEGIN
  -- Loop through all workspaces and initialize those without channels
  FOR workspace_record IN
    SELECT w.id as workspace_id, w.created_by as owner_id
    FROM public.workspaces w
    LEFT JOIN public.channels c ON c.workspace_id = w.id
    WHERE c.id IS NULL
    GROUP BY w.id, w.created_by
  LOOP
    -- Initialize this workspace
    PERFORM public.initialize_workspace_defaults(
      workspace_record.workspace_id,
      workspace_record.owner_id
    );
    initialized_count := initialized_count + 1;
  END LOOP;
  
  IF initialized_count > 0 THEN
    RAISE NOTICE 'Successfully initialized % existing workspaces with default channels', initialized_count;
  ELSE
    RAISE NOTICE 'No existing workspaces needed initialization';
  END IF;
END $$;

-- Clean up the helper function (optional - remove if you want to keep it for manual use)
-- DROP FUNCTION IF EXISTS public.initialize_workspace_defaults(uuid, uuid);