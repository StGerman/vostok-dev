# ADR-012: Slug-Based Channel Routing Strategy

## Status
Accepted

## Context
The current system uses database ID-based routing for channels (`/channels/1`, `/channels/2`). This creates deployment brittleness because:

1. **Database ID Dependency**: URLs break when database is reset or migrated
2. **Environment Inconsistency**: Channel #1 in dev ≠ Channel #1 in production
3. **Poor UX**: URLs like `/channels/1` are not user-friendly or memorable
4. **SEO Impact**: Non-descriptive URLs provide no semantic value

The authentication system needs a reliable redirect target that works consistently across all environments.

## Decision
We will migrate from ID-based channel routing to slug-based routing using deterministic, human-readable channel slugs.

## Rationale

### Chosen: Slug-Based Routing (`/channels/general`)
- **Deployment Safety**: URLs work consistently across environments
- **User Experience**: Memorable, descriptive URLs (`/channels/general` vs `/channels/1`)
- **SEO Benefits**: Semantic URLs improve search engine understanding
- **Workspace Scoping**: Slugs can be scoped to workspace namespaces
- **Predictable Defaults**: Can guarantee `/channels/general` exists via seeding

### Rejected Alternatives

**Keep ID-Based Routing**
- ❌ **Deployment Brittleness**: URLs break across environment resets
- ❌ **Poor UX**: Non-descriptive URLs confuse users
- ❌ **Environment Coupling**: Different IDs in dev/staging/production
- ❌ **Redirect Complexity**: Cannot guarantee stable redirect targets

**UUID-Based Routing**
- ❌ **Poor UX**: Long, unreadable URLs
- ❌ **No Semantic Value**: UUIDs provide no context to users
- ❌ **Memorability**: Impossible for users to remember or share

**Hybrid ID + Slug**
- ❌ **Complexity**: Need to maintain both systems
- ❌ **Migration Overhead**: Double the routing logic
- ❌ **Inconsistency**: Mixed URL patterns confuse users

## Implementation Details

### Slug Format Requirements
```javascript
// Validation regex
const SLUG_PATTERN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/

// Format rules:
// - Lowercase alphanumeric + hyphens only
// - Must start and end with alphanumeric
// - Maximum 64 characters
// - No consecutive hyphens
```

### Reserved Slugs
```javascript
const RESERVED_SLUGS = [
  'new', 'create', 'settings', 'edit', 'admin', 
  'api', 'join', 'invite', 'search'
]
// Prevents conflicts with application routes
```

### Workspace Scoping Strategy
```javascript
// Slug uniqueness per workspace
// Global uniqueness if no workspace context
const isSlugAvailable = (slug, workspaceId) => {
  return !channels.some(c => 
    c.slug === slug && c.workspace_id === workspaceId
  )
}

// Conflict resolution
const resolveSlugConflict = (baseSlug, workspaceId) => {
  let counter = 1
  let candidateSlug = baseSlug
  
  while (!isSlugAvailable(candidateSlug, workspaceId)) {
    candidateSlug = `${baseSlug}-${counter}`
    counter++
  }
  
  return candidateSlug
}
```

### Default Channel Strategy
```javascript
// Guaranteed default channels via workspace initialization
const DEFAULT_CHANNELS = [
  { slug: 'general', name: 'General' },      // Primary default
  { slug: 'random', name: 'Random' },       // Secondary fallback  
  { slug: 'announcements', name: 'Announcements' } // Tertiary fallback
]

// Redirect fallback logic
const getChannelRedirect = (user, workspace) => {
  return user.lastVisitedChannel?.slug
    || workspace.defaultChannel?.slug
    || 'general' // Guaranteed to exist via seeding
}
```

## Migration Strategy

### Phase 1: Add Slug Column (Non-Breaking)
```sql
-- Add slug column with unique constraint
ALTER TABLE channels ADD COLUMN slug VARCHAR(64);
CREATE UNIQUE INDEX channels_workspace_slug_idx 
  ON channels(workspace_id, slug);

-- Populate slugs for existing channels
UPDATE channels SET slug = CASE
  WHEN name = 'general' THEN 'general'
  WHEN name = 'random' THEN 'random'  
  WHEN name = 'announcements' THEN 'announcements'
  ELSE lower(regexp_replace(name, '[^a-z0-9]+', '-', 'g'))
END;

-- Make slug required after population
ALTER TABLE channels ALTER COLUMN slug SET NOT NULL;
```

### Phase 2: Dual Routing Support
```javascript
// Support both ID and slug routes during transition
// pages/channels/[idOrSlug].js
export async function getServerSideProps({ params }) {
  const { idOrSlug } = params
  
  // Try slug first, fallback to ID
  let channel = await getChannelBySlug(idOrSlug)
  if (!channel && /^\d+$/.test(idOrSlug)) {
    channel = await getChannelById(idOrSlug)
    
    // Redirect ID routes to slug routes
    if (channel) {
      return {
        redirect: {
          destination: `/channels/${channel.slug}`,
          permanent: true // 301 redirect for SEO
        }
      }
    }
  }
  
  return { props: { channel } }
}
```

### Phase 3: Update Internal Links
```javascript
// Replace all internal channel links
// Before: <Link href={`/channels/${channel.id}`}>
// After:  <Link href={`/channels/${channel.slug}`}>

// Update redirect logic in auth
const getRedirect = (user, workspace) => {
  return user.lastVisitedChannel?.slug 
    ? `/channels/${user.lastVisitedChannel.slug}`
    : `/channels/general`
}
```

### Phase 4: Remove ID Route Support (After 30 days)
```javascript
// Remove ID fallback logic
// Keep only slug-based routing
// Update 404 handling for invalid slugs
```

## Database Schema Changes

### Channels Table Updates
```sql
-- Final schema after migration
CREATE TABLE channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) NOT NULL,
  name VARCHAR(100) NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id),
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure slug uniqueness per workspace
  CONSTRAINT channels_workspace_slug_unique 
    UNIQUE (workspace_id, slug),
    
  -- Validate slug format
  CONSTRAINT channels_slug_format 
    CHECK (slug ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$'),
    
  -- Prevent reserved slugs
  CONSTRAINT channels_slug_not_reserved 
    CHECK (slug NOT IN ('new', 'create', 'settings', 'edit', 'admin'))
);
```

### Index Strategy
```sql
-- Primary lookup index (workspace + slug)
CREATE UNIQUE INDEX channels_workspace_slug_idx 
  ON channels(workspace_id, slug);

-- Fallback index for migration period (ID lookup)
CREATE INDEX channels_id_idx ON channels(id);

-- User's channels index (for permissions)
CREATE INDEX channels_created_by_idx ON channels(created_by);
```

## Consequences

### Positive
- **Deployment Safety**: URLs work consistently across all environments
- **Better UX**: Descriptive, memorable URLs improve user experience
- **SEO Benefits**: Semantic URLs improve search engine ranking
- **Predictable Redirects**: Can guarantee `/channels/general` exists
- **Workspace Isolation**: Slugs scoped to workspace prevent conflicts
- **Developer Experience**: Easier debugging with meaningful URLs

### Negative
- **Migration Complexity**: Need to support dual routing during transition
- **Slug Conflicts**: Need resolution strategy for duplicate names
- **Database Changes**: Schema migration required for existing data
- **URL Length**: Slugs potentially longer than IDs
- **Validation Overhead**: Need to validate slug format and uniqueness

### Mitigation
- **Gradual Migration**: Dual routing support prevents breaking changes
- **Conflict Resolution**: Automatic suffix generation handles duplicates
- **Validation**: Database constraints prevent invalid slugs
- **Monitoring**: Track 404s during migration to catch issues
- **Rollback Plan**: Can revert to ID routing if critical issues found

## Performance Considerations

### Database Performance
```sql
-- Slug lookups use workspace + slug index (very fast)
SELECT * FROM channels 
WHERE workspace_id = $1 AND slug = $2;

-- Index covers the query completely
EXPLAIN: Index Only Scan on channels_workspace_slug_idx
```

### Caching Strategy
```javascript
// Cache channel slug → ID mapping
const channelCache = new Map()

const getChannelBySlug = async (slug, workspaceId) => {
  const cacheKey = `${workspaceId}:${slug}`
  
  if (channelCache.has(cacheKey)) {
    return channelCache.get(cacheKey)
  }
  
  const channel = await db.getChannelBySlug(slug, workspaceId)
  channelCache.set(cacheKey, channel)
  return channel
}
```

## Related Decisions
- [ADR-010: Workspace Initialization Strategy](./adr-010-workspace-initialization-strategy.md) - Default channel creation that this relies on
- [ADR-009: Workspace Context in JWT Claims](./adr-009-workspace-context-in-jwt.md) - Workspace scoping that enables slug namespacing
- [ADR-011: Authentication Form Simplification](./adr-011-authentication-form-simplification.md) - Simplified redirect logic that benefits from predictable slugs

## Success Metrics
- **Zero Broken URLs**: No 404s from environment changes
- **Migration Success**: 100% of existing channels get valid slugs
- **Performance**: Slug lookups <50ms (same as ID lookups)
- **User Adoption**: Users share slug-based URLs instead of copying from address bar
- **SEO Improvement**: Channel pages indexed with descriptive URLs

## Future Considerations
- **Custom Slugs**: Allow users to customize channel slugs
- **Slug History**: Track slug changes for permanent redirects
- **Internationalization**: Support non-English slugs with proper encoding
- **Slug Analytics**: Track which channels are accessed via direct URL entry