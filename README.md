# Realtime chat example using Supabase

This is a full-stack Slack clone example using:

- Frontend:
  - [Next.js](https://github.com/vercel/next.js) - a React framework for production.
  - [Supabase.js](https://supabase.com/docs/library/getting-started) for user management and realtime data syncing.
- Backend:
  - [supabase.com/dashboard](https://supabase.com/dashboard/): hosted Postgres database with restful API for usage with Supabase.js.

## Demo

- CodeSandbox: https://codesandbox.io/s/github/supabase/supabase/tree/master/examples/nextjs-slack-clone

![Demo animation gif](./public/slack-clone-demo.gif)

## Deploy with Vercel

The Vercel deployment will guide you through creating a Supabase account and project. After installation of the Supabase integration, all relevant environment variables will be set up so that the project is usable immediately after deployment 🚀

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsupabase%2Fsupabase%2Ftree%2Fmaster%2Fexamples%2Fslack-clone%2Fnextjs-slack-clone&project-name=supabase-nextjs-slack-clone&repository-name=supabase-nextjs-slack-clone&integration-ids=oac_VqOgBHqhEoFTPzGkPd7L0iH6&external-id=https%3A%2F%2Fgithub.com%2Fsupabase%2Fsupabase%2Ftree%2Fmaster%2Fexamples%2Fslack-clone%2Fnextjs-slack-clone)

## Build from scratch

### 1. Create new project

Sign up to Supabase - [https://supabase.com/dashboard](https://supabase.com/dashboard) and create a new project. Wait for your database to start.

### 2. Run "Slack Clone" Quickstart

Once your database has started, run the "Slack Clone" quickstart.

![Slack Clone Quick Start](https://user-images.githubusercontent.com/1811651/101558751-73fecc80-3974-11eb-80be-423fa2789877.png)

### 3. Get the URL and Key

Go to the Project Settings (the cog icon), open the API tab, and find your API URL and `anon` key. You'll need these in the next step.

The `anon` key is your client-side API key. It allows "anonymous access" to your database, until the user has logged in. Once they have logged in, the keys will switch to the user's own login token. This enables row level security for your data. Read more about this [below](#postgres-row-level-security).

![image](https://user-images.githubusercontent.com/10214025/88916245-528c2680-d298-11ea-8a71-708f93e1ce4f.png)

**_NOTE_**: The `service_role` key has full access to your data, bypassing any security policies. These keys have to be kept secret and are meant to be used in server environments and never on a client or browser.

## Supabase details

### Using a Remote Supabase Project

1. Create or select a project on [Supabase Dashboard](https://supabase.com/dashboard).
2. Copy and fill the dotenv template `cp .env.production.example .env.production`
3. Link the local project and merge the local configuration with the remote one:

```bash
SUPABASE_ENV=production npx supabase@latest link --project-ref <your-project-ref>
```

3. Sync the configuration:

```bash
SUPABASE_ENV=production npx supabase@latest config push
```

4. Sync the database schema:

```bash
SUPABASE_ENV=production npx supabase@latest db push
```

## Vercel Preview with Branching

Supabase integrates seamlessly with Vercel's preview branches, giving each branch a dedicated Supabase project. This setup allows testing database migrations or service configurations safely before applying them to production.

### Steps

1. Ensure the Vercel project is linked to a Git repository.
2. Configure the "Preview" environment variables in Vercel:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

3. Create a new branch, make changes (e.g., update `max_frequency`), and push the branch to Git.
   - Open a pull request to trigger Vercel + Supabase integration.
   - Upon successful deployment, the preview environment reflects the changes.

![Preview Checks](https://github.com/user-attachments/assets/db688cc2-60fd-4463-bbed-e8ecc11b1a39)

---

### Role-based access control (RBAC)

Use [plus addressing](https://en.wikipedia.org/wiki/Email_address#Subaddressing) to sign up users with the `admin` & `moderator` roles. Email addresses including `+supaadmin@` will be assigned the `admin` role, and email addresses including `+supamod@` will be assigned the `moderator` role. For example:

```
// admin user
email+supaadmin@example.com

// moderator user
email+supamod@example.com
```

Users with the `moderator` role can delete all messages. Users with the `admin` role can delete all messages and channels (note: it's not recommended to delete the `public` channel).

### Postgres Row level security

This project uses very high-level Authorization using Postgres' Row Level Security.
When you start a Postgres database on Supabase, we populate it with an `auth` schema, and some helper functions.
When a user logs in, they are issued a JWT with the role `authenticated` and their UUID.
We can use these details to provide fine-grained control over what each user can and cannot do.

- For the full schema refer to [full-schema.sql](./full-schema.sql).
- For documentation on Role-based Access Control, refer to the [docs](https://supabase.com/docs/guides/auth/custom-claims-and-role-based-access-control-rbac).

## Testing

This project includes basic happy path tests for authentication and chat functionality.

### Running Tests

```bash
# Install test dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Coverage

- **Authentication Flow**: Login, signup, validation
- **Chat Functionality**: Messaging, real-time updates, user interactions

For detailed test documentation, see [__tests__/README.md](./__tests__/README.md).

## Architecture Decision Records (ADRs)

This project documents key architectural decisions in the `docs/adr/` directory:

- [ADR-001: UI Framework Choice](./docs/adr/adr-001-ui-framework-choice.md) - Decision to adopt Shadcn UI + Tailwind CSS for component architecture
- [ADR-002: Mobile-First Responsive Strategy](./docs/adr/adr-002-mobile-first-responsive-strategy.md) - Sheet navigation for mobile, fixed sidebar for desktop
- [ADR-003: No Optimistic Updates](./docs/adr/adr-003-no-optimistic-updates.md) - Rely on real-time subscriptions instead of optimistic UI updates
- [ADR-004: Scope Reduction Decisions](./docs/adr/adr-004-scope-reduction-decisions.md) - Removed search, badges, and delete features for MVP
- [ADR-005: Test Compatibility Strategy](./docs/adr/adr-005-test-compatibility-strategy.md) - Approach for maintaining existing Jest tests during UI migration
- [ADR-006: Component Architecture](./docs/adr/adr-006-component-architecture.md) - Structure and patterns for Shadcn-based components
- [ADR-007: Real-Time Subscription Strategy](./docs/adr/adr-007-real-time-subscription-strategy.md) - Supabase postgres_changes approach vs alternatives
- [ADR-008: Authentication & Role Management](./docs/adr/adr-008-authentication-role-management.md) - Email-based role detection using plus addressing
- [ADR-009: Workspace Context in JWT Claims](./docs/adr/adr-009-workspace-context-in-jwt.md) - Storing workspace context in JWT for RLS policy performance
- [ADR-010: Workspace Initialization Strategy](./docs/adr/adr-010-workspace-initialization-strategy.md) - Auto-creating default channels and welcome messages for new workspaces
- [ADR-011: Authentication Form Simplification](./docs/adr/adr-011-authentication-form-simplification.md) - Replacing complex state machine with single loading state + React Hook Form
- [ADR-012: Slug-Based Channel Routing](./docs/adr/adr-012-slug-based-channel-routing.md) - Migration from ID-based to slug-based channel URLs for deployment safety

These ADRs provide context for technical decisions and can help contributors understand the reasoning behind the current architecture.

## Authors

- [Supabase](https://supabase.com)

Supabase is open source, we'd love for you to follow along and get involved at https://github.com/supabase/supabase
