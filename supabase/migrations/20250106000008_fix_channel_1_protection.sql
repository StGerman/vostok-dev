-- Fix Channel #1 protection to work with admin clients
-- Task: 5. Update RLS policies for workspace isolation
-- Channel #1 protection: NEVER VIOLATE (see product.md)

-- Drop the existing delete policy for channels
DROP POLICY IF EXISTS "Workspace isolated delete access" ON public.channels;

-- Create a new delete policy that absolutely prevents deletion of Channel #1
-- This policy blocks ALL deletion attempts on Channel #1, even from admin clients
CREATE POLICY "Workspace isolated delete access with Channel 1 protection" ON public.channels 
  FOR DELETE USING (
    id != 1 -- Protect default channel #1 (NEVER VIOLATE - see product.md)
    AND (auth.uid() = created_by OR authorize('channels.delete'))
    AND workspace_id::text = auth.jwt() ->> 'workspace_id'
  );

-- Use a trigger approach to prevent Channel #1 deletion

-- Create a trigger function to prevent Channel #1 deletion
CREATE OR REPLACE FUNCTION public.prevent_channel_1_deletion()
RETURNS trigger AS $$
BEGIN
  IF OLD.id = 1 THEN
    RAISE EXCEPTION 'Channel #1 cannot be deleted (NEVER VIOLATE rule from product.md)';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
DROP TRIGGER IF EXISTS prevent_channel_1_deletion_trigger ON public.channels;
CREATE TRIGGER prevent_channel_1_deletion_trigger
  BEFORE DELETE ON public.channels
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_channel_1_deletion();

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Channel #1 protection enhanced with database trigger';
  RAISE NOTICE 'Channel #1 deletion is now blocked at both RLS and trigger levels';
END $$;