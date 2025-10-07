-- Verify Task 6: Update authentication system with workspace context
-- Requirements: 1.1, 1.2, 1.3, 1.4
-- See ADR-009 for workspace context in JWT claims rationale
-- See ADR-008 for authentication & role management patterns

-- 1. Verify custom_access_token_hook includes workspace_id in JWT claims
-- See ADR-009: JWT claims provide workspace context for data isolation
SELECT 
  'custom_access_token_hook function' as component,
  CASE 
    WHEN EXISTS(
      SELECT 1 FROM pg_proc 
      WHERE proname = 'custom_access_token_hook' 
      AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
      AND prosrc LIKE '%workspace_id%'
    ) THEN 'PASS - Function exists and includes workspace_id logic'
    ELSE 'FAIL - Function missing or no workspace_id logic'
  END as status;

-- 2. Verify handle_new_user trigger creates workspace and adds user as owner
-- See ADR-008: Authentication system handles user role assignment
SELECT 
  'handle_new_user function' as component,
  CASE 
    WHEN EXISTS(
      SELECT 1 FROM pg_proc 
      WHERE proname = 'handle_new_user' 
      AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
      AND prosrc LIKE '%workspace%'
      AND prosrc LIKE '%workspace_members%'
    ) THEN 'PASS - Function includes workspace creation logic'
    ELSE 'FAIL - Function missing workspace creation logic'
  END as status;

-- 3. Verify supabase_auth_admin role has necessary permissions
-- See ADR-008: JWT claims require database access for role determination
SELECT 
  'supabase_auth_admin permissions' as component,
  CASE 
    WHEN EXISTS(
      SELECT 1 FROM information_schema.role_table_grants 
      WHERE grantee = 'supabase_auth_admin' 
      AND table_name = 'workspace_members'
      AND table_schema = 'public'
    ) THEN 'PASS - Has workspace_members permissions'
    ELSE 'FAIL - Missing workspace_members permissions'
  END as status;

-- 4. Verify workspace tables are in realtime publication
-- See ADR-007: Real-time subscriptions automatically respect RLS policies
SELECT 
  'realtime publication' as component,
  CASE 
    WHEN (
      SELECT COUNT(*) 
      FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' 
      AND schemaname = 'public' 
      AND tablename IN ('workspaces', 'workspace_members')
    ) = 2 THEN 'PASS - Both workspace tables in publication'
    ELSE 'FAIL - Workspace tables missing from publication'
  END as status;

-- 5. Verify trigger exists and is active
-- See ADR-008: Authentication system handles automatic user setup
SELECT 
  'on_auth_user_created trigger' as component,
  CASE 
    WHEN EXISTS(
      SELECT 1 FROM pg_trigger 
      WHERE tgname = 'on_auth_user_created'
      AND tgenabled = 'O'  -- O = enabled
    ) THEN 'PASS - Trigger exists and is enabled'
    ELSE 'FAIL - Trigger missing or disabled'
  END as status;