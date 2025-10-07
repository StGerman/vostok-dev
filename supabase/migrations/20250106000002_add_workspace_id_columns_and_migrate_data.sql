-- Add workspace_id columns and migrate data
-- Requirements: 4.3, 4.4
-- Task: 3. Add workspace_id columns and migrate data
-- See ADR-009 for workspace context in JWT claims rationale

-- Step 1: Add nullable workspace_id columns to existing tables
-- See ADR-009 for workspace context in JWT claims rationale
ALTER TABLE public.channels ADD COLUMN workspace_id uuid REFERENCES public.workspaces;
ALTER TABLE public.messages ADD COLUMN workspace_id uuid REFERENCES public.workspaces;

COMMENT ON COLUMN public.channels.workspace_id IS 'Reference to the workspace this channel belongs to.';
COMMENT ON COLUMN public.messages.workspace_id IS 'Reference to the workspace this message belongs to.';

-- Step 2: Populate workspace_id for all existing channels and messages
DO $$
DECLARE
  channel_record record;
  message_record record;
  user_workspace_id uuid;
  channels_updated integer := 0;
  messages_updated integer := 0;
  orphaned_messages integer := 0;
BEGIN
  RAISE NOTICE 'Starting data migration for channels and messages';
  
  -- Migrate channels: assign to workspace of channel creator
  FOR channel_record IN SELECT id, created_by, slug FROM public.channels WHERE workspace_id IS NULL LOOP
    -- Get the workspace_id for the channel creator
    SELECT workspace_id INTO user_workspace_id
    FROM public.workspace_members
    WHERE user_id = channel_record.created_by;
    
    IF user_workspace_id IS NOT NULL THEN
      UPDATE public.channels
      SET workspace_id = user_workspace_id
      WHERE id = channel_record.id;
      
      channels_updated := channels_updated + 1;
      RAISE NOTICE 'Updated channel "%" (ID: %) with workspace %', channel_record.slug, channel_record.id, user_workspace_id;
    ELSE
      RAISE WARNING 'Channel creator % for channel "%" (ID: %) has no workspace membership', channel_record.created_by, channel_record.slug, channel_record.id;
    END IF;
  END LOOP;
  
  -- Migrate messages: assign to workspace of message author first
  FOR message_record IN SELECT id, user_id, channel_id FROM public.messages WHERE workspace_id IS NULL LOOP
    -- Get the workspace_id for the message author
    SELECT workspace_id INTO user_workspace_id
    FROM public.workspace_members
    WHERE user_id = message_record.user_id;
    
    IF user_workspace_id IS NOT NULL THEN
      UPDATE public.messages
      SET workspace_id = user_workspace_id
      WHERE id = message_record.id;
      
      messages_updated := messages_updated + 1;
    ELSE
      RAISE WARNING 'Message author % for message ID % has no workspace membership', message_record.user_id, message_record.id;
    END IF;
  END LOOP;
  
  -- Handle orphaned data: messages in channels not owned by message author
  -- Assign these messages to the workspace of the channel they belong to
  -- See ADR-004 for scope reduction decisions that prioritize data integrity over complex ownership tracking
  UPDATE public.messages 
  SET workspace_id = (
    SELECT c.workspace_id 
    FROM public.channels c 
    WHERE c.id = messages.channel_id
  )
  WHERE workspace_id IS NULL
    AND EXISTS (
      SELECT 1 FROM public.channels c 
      WHERE c.id = messages.channel_id 
      AND c.workspace_id IS NOT NULL
    );
  
  GET DIAGNOSTICS orphaned_messages = ROW_COUNT;
  
  RAISE NOTICE 'Migration completed: % channels updated, % messages updated, % orphaned messages fixed', 
    channels_updated, messages_updated, orphaned_messages;
END $$;

-- Step 3: Verify data integrity before making columns non-nullable
-- See ADR-004 for scope reduction decisions that prioritize data integrity verification
DO $$
DECLARE
  null_channel_workspaces integer;
  null_message_workspaces integer;
  invalid_channel_references integer;
  invalid_message_references integer;
BEGIN
  RAISE NOTICE 'Verifying data integrity before making columns non-nullable';
  
  -- Check for null workspace_id values in channels
  SELECT COUNT(*) INTO null_channel_workspaces
  FROM public.channels
  WHERE workspace_id IS NULL;
  
  -- Check for null workspace_id values in messages
  SELECT COUNT(*) INTO null_message_workspaces
  FROM public.messages
  WHERE workspace_id IS NULL;
  
  -- Check for invalid workspace references in channels
  SELECT COUNT(*) INTO invalid_channel_references
  FROM public.channels c
  LEFT JOIN public.workspaces w ON c.workspace_id = w.id
  WHERE c.workspace_id IS NOT NULL AND w.id IS NULL;
  
  -- Check for invalid workspace references in messages
  SELECT COUNT(*) INTO invalid_message_references
  FROM public.messages m
  LEFT JOIN public.workspaces w ON m.workspace_id = w.id
  WHERE m.workspace_id IS NOT NULL AND w.id IS NULL;
  
  IF null_channel_workspaces > 0 THEN
    RAISE EXCEPTION 'Data integrity check failed: % channels have null workspace_id', null_channel_workspaces;
  END IF;
  
  IF null_message_workspaces > 0 THEN
    RAISE EXCEPTION 'Data integrity check failed: % messages have null workspace_id', null_message_workspaces;
  END IF;
  
  IF invalid_channel_references > 0 THEN
    RAISE EXCEPTION 'Data integrity check failed: % channels have invalid workspace references', invalid_channel_references;
  END IF;
  
  IF invalid_message_references > 0 THEN
    RAISE EXCEPTION 'Data integrity check failed: % messages have invalid workspace references', invalid_message_references;
  END IF;
  
  RAISE NOTICE 'Data integrity verification passed successfully';
END $$;

-- Step 4: Make workspace_id columns non-nullable and add indexes
ALTER TABLE public.channels ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.messages ALTER COLUMN workspace_id SET NOT NULL;

-- Add indexes for optimal query performance
-- See ADR-009 for workspace context performance considerations
CREATE INDEX idx_channels_workspace_id ON public.channels(workspace_id);
CREATE INDEX idx_messages_workspace_id ON public.messages(workspace_id);

-- Add composite indexes for common query patterns
CREATE INDEX idx_messages_workspace_channel ON public.messages(workspace_id, channel_id);
CREATE INDEX idx_channels_workspace_created_by ON public.channels(workspace_id, created_by);

-- Final success message
DO $$
BEGIN
  RAISE NOTICE 'Migration completed successfully: workspace_id columns added and data migrated';
END $$;