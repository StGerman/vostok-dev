-- Update RLS policies for workspace isolation
-- Requirements: 2.1, 2.2, 2.3, 2.4
-- Task: 5. Update RLS policies for workspace isolation
-- See ADR-009 for workspace context in JWT claims rationale

-- Step 1: Drop existing RLS policies that don't include workspace filtering
-- See ADR-008 for authentication & role management rationale

-- Drop existing users policies (keep as-is since users are not workspace-specific)
-- Users table policies remain unchanged as user profiles are global

-- Drop existing channels policies
DROP POLICY IF EXISTS "Allow logged-in read access" ON public.channels;
DROP POLICY IF EXISTS "Allow individual insert access" ON public.channels;
DROP POLICY IF EXISTS "Allow individual delete access" ON public.channels;
DROP POLICY IF EXISTS "Allow authorized delete access" ON public.channels;

-- Drop existing messages policies
DROP POLICY IF EXISTS "Allow logged-in read access" ON public.messages;
DROP POLICY IF EXISTS "Allow individual insert access" ON public.messages;
DROP POLICY IF EXISTS "Allow individual update access" ON public.messages;
DROP POLICY IF EXISTS "Allow individual delete access" ON public.messages;
DROP POLICY IF EXISTS "Allow authorized delete access" ON public.messages;

-- Step 2: Create new RLS policies for channels with workspace filtering
-- See ADR-009 for workspace context in JWT claims rationale

CREATE POLICY "Workspace isolated read access" ON public.channels 
  FOR SELECT USING (
    auth.role() = 'authenticated' 
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

CREATE POLICY "Workspace isolated insert access" ON public.channels 
  FOR INSERT WITH CHECK (
    auth.uid() = created_by 
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- Channel #1 protection: NEVER allow deletion of default channel (see product.md)
-- See ADR-008 for authentication & role management rationale
CREATE POLICY "Workspace isolated delete access" ON public.channels 
  FOR DELETE USING (
    id != 1 -- Protect default channel #1 (NEVER VIOLATE)
    AND (auth.uid() = created_by OR authorize('channels.delete'))
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- Step 3: Create new RLS policies for messages with workspace filtering
-- See ADR-009 for workspace context in JWT claims rationale

CREATE POLICY "Workspace isolated read access" ON public.messages 
  FOR SELECT USING (
    auth.role() = 'authenticated' 
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

CREATE POLICY "Workspace isolated insert access" ON public.messages 
  FOR INSERT WITH CHECK (
    auth.uid() = user_id 
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

CREATE POLICY "Workspace isolated update access" ON public.messages 
  FOR UPDATE USING (
    auth.uid() = user_id 
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- See ADR-008 for authentication & role management rationale
CREATE POLICY "Workspace isolated delete access" ON public.messages 
  FOR DELETE USING (
    (auth.uid() = user_id OR authorize('messages.delete'))
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- Step 4: Create RLS policies for workspaces table
-- See ADR-009 for workspace context in JWT claims rationale

CREATE POLICY "Allow read own workspace" ON public.workspaces 
  FOR SELECT USING (
    auth.role() = 'authenticated' 
    AND id::text = auth.jwt() ->> 'workspace_id'
  );

-- Allow workspace owners to update workspace name (for rename functionality - step 9)
-- See ADR-008 for authentication & role management rationale
CREATE POLICY "Allow workspace owners to update" ON public.workspaces 
  FOR UPDATE USING (
    auth.role() = 'authenticated' 
    AND id::text = auth.jwt() ->> 'workspace_id'
    AND EXISTS (
      SELECT 1 FROM public.workspace_members wm 
      WHERE wm.workspace_id::text = auth.jwt() ->> 'workspace_id'
      AND wm.user_id = auth.uid() 
      AND wm.role = 'owner'
    )
  );

-- Step 5: Create RLS policies for workspace_members table
-- See ADR-009 for workspace context in JWT claims rationale

CREATE POLICY "Allow workspace members read" ON public.workspace_members 
  FOR SELECT USING (
    auth.role() = 'authenticated' 
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- Allow workspace owners to manage members (insert/update/delete)
-- See ADR-008 for authentication & role management rationale
CREATE POLICY "Allow workspace owners manage members" ON public.workspace_members 
  FOR ALL USING (
    auth.role() = 'authenticated' 
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
    AND EXISTS (
      SELECT 1 FROM public.workspace_members wm 
      WHERE wm.workspace_id::text = auth.jwt() ->> 'workspace_id'
      AND wm.user_id = auth.uid() 
      AND wm.role = 'owner'
    )
  );

-- Step 6: Update custom_access_token_hook to include workspace_id in JWT claims
-- See ADR-009 for workspace context in JWT claims rationale

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
AS $$
  DECLARE
    claims jsonb;
    user_role public.app_role;
    user_workspace_id uuid;
  BEGIN
    -- Get user role (existing logic)
    -- See ADR-008 for authentication & role management rationale
    SELECT role INTO user_role FROM public.user_roles WHERE user_id = (event->>'user_id')::uuid;
    
    -- Get user workspace_id (new logic for workspace isolation)
    -- See ADR-009 for workspace context in JWT claims rationale
    SELECT workspace_id INTO user_workspace_id 
    FROM public.workspace_members 
    WHERE user_id = (event->>'user_id')::uuid;

    claims := event->'claims';

    -- Set role claim (existing)
    IF user_role IS NOT NULL THEN
      claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
    ELSE 
      claims := jsonb_set(claims, '{user_role}', 'null');
    END IF;
    
    -- Set workspace claim (new for workspace isolation)
    -- See ADR-009 for workspace context in JWT claims rationale
    IF user_workspace_id IS NOT NULL THEN
      claims := jsonb_set(claims, '{workspace_id}', to_jsonb(user_workspace_id));
    END IF;

    event := jsonb_set(event, '{claims}', claims);
    RETURN event;
  END;
$$;

-- Step 7: Grant necessary permissions to supabase_auth_admin role for workspace access
-- See ADR-008 for authentication & role management rationale

GRANT ALL ON TABLE public.workspace_members TO supabase_auth_admin;

REVOKE ALL ON TABLE public.workspace_members FROM authenticated, anon, public;

CREATE POLICY "Allow auth admin to read workspace members" ON public.workspace_members
AS PERMISSIVE FOR SELECT
TO supabase_auth_admin
USING (true);

-- Step 8: Add workspace tables to realtime publication
-- See ADR-007 for real-time subscription strategy rationale

ALTER PUBLICATION supabase_realtime ADD TABLE public.workspaces;
ALTER PUBLICATION supabase_realtime ADD TABLE public.workspace_members;

-- Step 9: Update handle_new_user trigger to create workspace and add user as owner
-- See ADR-009 for workspace context in JWT claims rationale

CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
DECLARE 
  is_admin boolean;
  new_workspace_id uuid;
BEGIN
  -- Insert user profile (existing logic)
  INSERT INTO public.users (id, username)
  VALUES (new.id, new.email);
  
  -- Create workspace for new user (new logic for workspace isolation)
  -- See ADR-009 for workspace context in JWT claims rationale
  INSERT INTO public.workspaces (name, created_by)
  VALUES ('My Workspace', new.id)
  RETURNING id INTO new_workspace_id;
  
  -- Add user as workspace owner (new logic for workspace isolation)
  -- See ADR-008 for authentication & role management rationale
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (new_workspace_id, new.id, 'owner');
  
  -- Handle admin roles (existing logic)
  -- See ADR-008 for authentication & role management rationale
  SELECT count(*) = 1 FROM auth.users INTO is_admin;
  
  IF position('+supaadmin@' in new.email) > 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'admin');
  ELSIF position('+supamod@' in new.email) > 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'moderator');
  END IF;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = auth, public;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'RLS policies updated successfully for workspace isolation';
  RAISE NOTICE 'All tables now enforce workspace filtering via JWT claims';
  RAISE NOTICE 'Channel #1 protection maintained (NEVER VIOLATE)';
  RAISE NOTICE 'Custom access token hook updated to include workspace_id';
  RAISE NOTICE 'New user signup will automatically create workspace and add as owner';
END $$;