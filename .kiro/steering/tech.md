# Technology Stack

## Frontend

- **Next.js 15.5.4** - React framework with SSR/SSG capabilities
- **React 18.2.0** - UI library with hooks and context
- **Tailwind CSS 3.3.2** - Utility-first CSS framework
- **SCSS** - CSS preprocessor for custom styles

## Backend & Database

- **Supabase** - Backend-as-a-Service providing:
  - PostgreSQL database with Row Level Security (RLS)
  - Real-time subscriptions
  - Authentication & authorization
  - RESTful API
- **@supabase/supabase-js 2.39.6** - JavaScript client library

## Authentication & Security

- **JWT tokens** with role-based claims
- **Row Level Security (RLS)** policies on all tables
- **Role-based Access Control (RBAC)** with custom permissions
- **jwt-decode 4.0.0** - For parsing JWT tokens

## Development Tools

- **Node.js** - Runtime environment
- **PostCSS & Autoprefixer** - CSS processing
- **dotenv** - Environment variable management

## Common Commands

### Development

```bash
npm run dev              # Start development server with env validation
npm run dev:skip-validation  # Start dev server without env validation
npm run validate-env     # Validate environment variables
```

### Production

```bash
npm run build           # Build for production
npm run start           # Start production server
npm run export          # Export static files
```

### Database (Supabase CLI)

```bash
# Link to remote project
SUPABASE_ENV=production npx supabase@latest link --project-ref <project-ref>

# Push configuration
SUPABASE_ENV=production npx supabase@latest config push

# Push database schema
SUPABASE_ENV=production npx supabase@latest db push
```

## Deployment

- **Vercel** - Primary deployment platform with seamless Next.js integration
- **Vercel Preview Branches** - Each branch gets dedicated Supabase project for testing
- **One-click deployment** - Use Vercel button in README for instant setup
- Vercel integration automatically configures environment variables

## Environment Configuration

- Environment validation runs automatically in development
- Required variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- Use `.env.local` for development, `.env.production` for production
- Vercel automatically manages environment variables through Supabase integration
