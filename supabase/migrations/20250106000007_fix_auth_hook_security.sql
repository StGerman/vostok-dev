-- Fix custom_access_token_hook function security settings
-- Task: 5. Update RLS policies for workspace isolation

-- Drop and recreate the function with SECURITY DEFINER
DROP FUNCTION IF EXISTS public.custom_access_token_hook(jsonb);

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
  DECLARE
    claims jsonb;
    user_role public.app_role;
    user_workspace_id uuid;
  BEGIN
    -- Initialize claims from event
    claims := event->'claims';
    
    -- Handle null claims
    IF claims IS NULL THEN
      claims := '{}'::jsonb;
    END IF;
    
    -- Get user role (existing logic)
    SELECT role INTO user_role 
    FROM public.user_roles 
    WHERE user_id = (event->>'user_id')::uuid;
    
    -- Get user workspace_id (new logic)
    SELECT workspace_id INTO user_workspace_id 
    FROM public.workspace_members 
    WHERE user_id = (event->>'user_id')::uuid;

    -- Set role claim (existing)
    IF user_role IS NOT NULL THEN
      claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
    ELSE 
      claims := jsonb_set(claims, '{user_role}', 'null');
    END IF;
    
    -- Set workspace claim (new for workspace isolation)
    IF user_workspace_id IS NOT NULL THEN
      claims := jsonb_set(claims, '{workspace_id}', to_jsonb(user_workspace_id));
    END IF;

    -- Update the event with new claims
    event := jsonb_set(event, '{claims}', claims);
    
    RETURN event;
  END;
$$;

-- Grant execute permission to supabase_auth_admin
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;

-- Revoke from other roles for security
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM authenticated, anon, public;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'custom_access_token_hook function recreated with SECURITY DEFINER';
END $$;