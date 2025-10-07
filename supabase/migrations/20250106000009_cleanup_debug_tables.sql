-- Clean up debug tables and policies
-- Task: 5. Update RLS policies for workspace isolation

-- Drop the debug logging table and related policies
DROP POLICY IF EXISTS "Allow auth admin to manage logs" ON public.auth_hook_logs;
DROP TABLE IF EXISTS public.auth_hook_logs;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Debug tables and policies cleaned up';
END $$;