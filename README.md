# Vostok.Dev Chat Platform

Real-time chat with role-based permissions and workspace isolation.

**Stack:** Next.js • Supabase • Shadcn UI • Tailwind CSS

## Quick Start

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsupabase%2Fsupabase%2Ftree%2Fmaster%2Fexamples%2Fslack-clone%2Fnextjs-slack-clone&project-name=supabase-nextjs-slack-clone&repository-name=supabase-nextjs-slack-clone&integration-ids=oac_VqOgBHqhEoFTPzGkPd7L0iH6&external-id=https%3A%2F%2Fgithub.com%2Fsupabase%2Fsupabase%2Ftree%2Fmaster%2Fexamples%2Fslack-clone%2Fnextjs-slack-clone)

```bash
npm install
cp .env.example .env.local
# Add Supabase credentials to .env.local
npm run dev
```

## Setup

1. Create [Supabase project](https://supabase.com/dashboard)
2. Add credentials to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_key
   ```
3. Initialize database:
   ```bash
   npx supabase link --project-ref your-ref
   npx supabase db push
   ```

## Authentication

**Admin users:** Use `+supaadmin@` in email (e.g., `user+supaadmin@example.com`)  
**Regular users:** Standard email addresses

| Action | User | Admin |
|--------|------|-------|
| Send/delete own messages | ✅ | ✅ |
| Delete any message | ❌ | ✅ |
| Create channels | ✅ | ✅ |
| Delete channels* | Own only | ✅ |

*Channel #1 cannot be deleted by anyone.

## Testing

```bash
npm test              # Run tests
npm run test:watch    # Watch mode
npm run format        # Format code
```

Tests cover authentication, real-time features, permissions, and UI components. See [__tests__/README.md](./__tests__/README.md) for details.

## Architecture

Key decisions documented in `docs/adr/`:
- [ADR-003: No Optimistic Updates](./docs/adr/adr-003-no-optimistic-updates.md) - Real-time strategy
- [ADR-008: Authentication & Role Management](./docs/adr/adr-008-authentication-role-management.md) - Email-based roles
- [ADR-014: Testing Strategy](./docs/adr/adr-014-testing-strategy.md) - Test approach
- [ADR-015: Unified Sidebar Navigation](./docs/adr/adr-015-unified-sidebar-navigation.md) - Responsive sidebar (supersedes ADR-013)
- [ADR-017: Error Handling & User Feedback Strategy](./docs/adr/adr-017-error-handling-user-feedback-strategy.md) - Unified error handling

```
components/    # UI components
pages/         # Next.js routes  
lib/           # Business logic
supabase/      # Database schema
__tests__/     # Test suites
docs/adr/      # Architecture decisions
```

## Contributing

1. Fork and clone
2. `npm install` and setup `.env.local`
3. Create feature branch
4. Add tests for new features
5. Ensure all tests pass
6. Submit PR

Built with [Supabase](https://supabase.com) • MIT License
