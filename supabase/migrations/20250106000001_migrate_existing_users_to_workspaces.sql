-- Migrate existing users to workspaces
-- Requirements: 4.1, 4.2
-- Task: 2. Migrate existing users to workspaces
-- See ADR-009 for workspace context in JWT claims rationale

-- Create default workspace for each existing user and add them as owners
DO $$
DECLARE
  user_record record;
  workspace_uuid uuid;
  user_count integer;
  workspace_count integer;
BEGIN
  -- Get count of existing users
  SELECT COUNT(*) INTO user_count FROM public.users;
  
  RAISE NOTICE 'Found % existing users to migrate', user_count;
  
  -- Create workspace for each existing user
  FOR user_record IN SELECT id, username FROM public.users LOOP
    RAISE NOTICE 'Creating workspace for user: % (ID: %)', user_record.username, user_record.id;
    
    -- Create workspace for user
    INSERT INTO public.workspaces (name, created_by)
    VALUES ('My Workspace', user_record.id)
    RETURNING id INTO workspace_uuid;
    
    -- Add user as owner of their workspace
    -- See ADR-008 for authentication & role management rationale
    INSERT INTO public.workspace_members (workspace_id, user_id, role)
    VALUES (workspace_uuid, user_record.id, 'owner');
    
    RAISE NOTICE 'Created workspace % for user %', workspace_uuid, user_record.username;
  END LOOP;
  
  -- Verify all users have workspaces
  SELECT COUNT(*) INTO workspace_count FROM public.workspace_members;
  
  IF user_count != workspace_count THEN
    RAISE EXCEPTION 'Migration verification failed: % users but % workspace memberships', user_count, workspace_count;
  END IF;
  
  RAISE NOTICE 'Migration completed successfully: % users migrated to workspaces', user_count;
END $$;

-- Verification queries to ensure migration integrity
DO $$
DECLARE
  users_without_workspace integer;
  duplicate_memberships integer;
  non_owner_memberships integer;
BEGIN
  -- Check for users without workspace membership
  SELECT COUNT(*) INTO users_without_workspace
  FROM public.users u
  LEFT JOIN public.workspace_members wm ON u.id = wm.user_id
  WHERE wm.user_id IS NULL;
  
  IF users_without_workspace > 0 THEN
    RAISE EXCEPTION 'Verification failed: % users without workspace membership', users_without_workspace;
  END IF;
  
  -- Check for users with multiple workspace memberships (should be impossible due to unique constraint)
  -- Single workspace membership enforced per Requirements 5.1-5.4
  SELECT COUNT(*) INTO duplicate_memberships
  FROM (
    SELECT user_id, COUNT(*) as membership_count
    FROM public.workspace_members
    GROUP BY user_id
    HAVING COUNT(*) > 1
  ) duplicates;
  
  IF duplicate_memberships > 0 THEN
    RAISE EXCEPTION 'Verification failed: % users with multiple workspace memberships', duplicate_memberships;
  END IF;
  
  -- Check that all migrated users are owners of their workspaces
  SELECT COUNT(*) INTO non_owner_memberships
  FROM public.workspace_members
  WHERE role != 'owner';
  
  IF non_owner_memberships > 0 THEN
    RAISE EXCEPTION 'Verification failed: % workspace memberships are not owners', non_owner_memberships;
  END IF;
  
  RAISE NOTICE 'All verification checks passed successfully';
END $$;