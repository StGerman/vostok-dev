-- Fix infinite recursion in workspace_members RLS policies
-- Issue: "Allow workspace owners manage members" policy queries workspace_members
-- which triggers the same policy, creating infinite recursion
-- See: https://github.com/supabase/supabase/discussions/1263

-- Drop the problematic policy
DROP POLICY IF EXISTS "Allow workspace owners manage members" ON public.workspace_members;

-- Create separate policies for each operation to avoid recursion
-- INSERT: Allow authenticated users to insert themselves as members (used by signup)
CREATE POLICY "Allow insert workspace members" ON public.workspace_members
  FOR INSERT 
  WITH CHECK (
    auth.role() = 'authenticated'
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- UPDATE: Only allow users to update their own membership
CREATE POLICY "Allow update own membership" ON public.workspace_members
  FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND user_id = auth.uid()
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- DELETE: Only allow users to delete their own membership (leave workspace)
CREATE POLICY "Allow delete own membership" ON public.workspace_members
  FOR DELETE
  USING (
    auth.role() = 'authenticated'
    AND user_id = auth.uid()
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- For admin operations (adding/removing members), we'll use service role
-- or create a separate function with SECURITY DEFINER that bypasses RLS
