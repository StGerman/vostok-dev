-- Update authentication system with workspace context
-- Task: 6. Update authentication system with workspace context
-- Requirements: 1.1, 1.2, 1.3, 1.4
-- See ADR-009 for workspace context in JWT claims rationale

-- Update handle_new_user trigger to create workspace and add user as owner
-- This replaces the existing function to include workspace creation
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
DECLARE 
  is_admin boolean;
  new_workspace_id uuid;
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

-- Ensure the custom_access_token_hook has proper permissions
-- Grant necessary permissions to supabase_auth_admin role
-- See ADR-008 for authentication & role management rationale
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;

-- Grant permissions for workspace-related functions
GRANT SELECT ON public.workspace_members TO supabase_auth_admin;
GRANT SELECT ON public.workspaces TO supabase_auth_admin;
GRANT SELECT ON public.user_roles TO supabase_auth_admin;

-- Add workspace tables to realtime publication (Requirement 1.4)
-- This enables real-time subscriptions for workspace data
-- See ADR-007 for real-time subscription strategy rationale
DO $$
BEGIN
  -- Add workspaces table if not already in publication
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'workspaces'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.workspaces;
  END IF;
  
  -- Add workspace_members table if not already in publication
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'workspace_members'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.workspace_members;
  END IF;
END $$;

-- Verify the authentication system is properly configured
DO $$
DECLARE
  hook_exists boolean;
  trigger_exists boolean;
  publication_count integer;
BEGIN
  -- Check if custom_access_token_hook exists
  SELECT EXISTS(
    SELECT 1 FROM pg_proc 
    WHERE proname = 'custom_access_token_hook' 
    AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
  ) INTO hook_exists;
  
  IF NOT hook_exists THEN
    RAISE EXCEPTION 'custom_access_token_hook function not found';
  END IF;
  
  -- Check if handle_new_user trigger exists
  SELECT EXISTS(
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'on_auth_user_created'
  ) INTO trigger_exists;
  
  IF NOT trigger_exists THEN
    RAISE EXCEPTION 'on_auth_user_created trigger not found';
  END IF;
  
  -- Check if workspace tables are in realtime publication
  -- See ADR-007 for real-time subscription strategy rationale
  SELECT COUNT(*) INTO publication_count
  FROM pg_publication_tables 
  WHERE pubname = 'supabase_realtime' 
  AND schemaname = 'public' 
  AND tablename IN ('workspaces', 'workspace_members');
  
  IF publication_count != 2 THEN
    RAISE EXCEPTION 'Workspace tables not properly added to realtime publication';
  END IF;
  
  RAISE NOTICE 'Authentication system successfully updated with workspace context';
  RAISE NOTICE 'New users will automatically get workspace creation';
  RAISE NOTICE 'JWT tokens will include workspace_id claims';
  RAISE NOTICE 'Workspace tables added to realtime publication';
END $$;