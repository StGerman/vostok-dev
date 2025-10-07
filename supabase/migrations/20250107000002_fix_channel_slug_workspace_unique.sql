-- Fix channel slug uniqueness to be per-workspace instead of global
-- This allows multiple workspaces to have channels with the same slug (e.g., "general")
-- See ADR-009 for workspace isolation rationale

-- Step 1: Drop the existing global unique constraint on slug
ALTER TABLE public.channels DROP CONSTRAINT IF EXISTS channels_slug_key;

-- Step 2: Create a composite unique constraint for slug + workspace_id
-- This ensures slugs are unique within each workspace but can be duplicated across workspaces
ALTER TABLE public.channels ADD CONSTRAINT channels_slug_workspace_unique 
  UNIQUE (slug, workspace_id);

-- Step 3: Create an index for better query performance on workspace-filtered channel lookups
CREATE INDEX IF NOT EXISTS idx_channels_workspace_slug 
  ON public.channels (workspace_id, slug);

-- Verification and success message
DO $$
BEGIN
  -- Verify the constraint was created successfully
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'channels_slug_workspace_unique' 
    AND table_name = 'channels'
  ) THEN
    RAISE NOTICE '✅ Channel slug uniqueness successfully updated to workspace-level';
    RAISE NOTICE '✅ Multiple workspaces can now have channels with the same slug';
    RAISE NOTICE '✅ Each workspace maintains unique channel slugs within its scope';
    RAISE NOTICE '✅ Performance index created for workspace + slug lookups';
  ELSE
    RAISE EXCEPTION 'Failed to create workspace-level unique constraint';
  END IF;
END $$;