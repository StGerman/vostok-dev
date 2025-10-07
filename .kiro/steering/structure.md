# Project Structure

## Root Level

- **Configuration files** - Next.js, Tailwind, PostCSS configs
- **Environment files** - `.env.example`, `.env.local`, `.env.production.example`
- **Database schema** - `full-schema.sql` (complete schema reference)

## Core Directories

### `/pages` - Next.js Pages (App Router)

- `_app.js` - Global app wrapper with UserContext provider and auth logic
- `index.js` - Landing/login page
- `channels/[id].js` - Dynamic channel page for chat interface

### `/components` - Reusable UI Components

- `Layout.js` - Main app layout with sidebar navigation
- `Message.js` - Individual message display component
- `MessageInput.js` - Message composition input
- `TrashIcon.js` - Delete icon component

### `/lib` - Business Logic & Utilities

- `Store.js` - Supabase client, custom hooks, and data operations
- `UserContext.js` - React context for user state management
- `env.js` - Environment configuration with validation
- `validateEnv.js` - Environment validation logic
- `authSettings.js` - Authentication configuration
- `testConnection.js` - Database connection testing

### `/styles` - Styling

- `style.scss` - Global SCSS styles (imported in `_app.js`)
- Tailwind CSS configured via `tailwind.config.js`

### `/supabase` - Database & Backend

- `config.toml` - Supabase project configuration
- `migrations/` - Database schema migrations (timestamped SQL files)
- `seed.sql` - Initial data seeding
- `.temp/` - Temporary CLI files (auto-generated)

### `/scripts` - Build & Development Scripts

- `validate-env.js` - Environment validation script

## Architecture Patterns

### State Management

- **React Context** for global user state (`UserContext`)
- **Custom hooks** (`useStore`) for data fetching and real-time subscriptions
- **Local state** with `useState` for component-specific data

### Data Flow

- **Supabase client** (`lib/Store.js`) handles all database operations
- **Real-time subscriptions** for live updates (messages, channels, users)
- **Row Level Security** policies enforce data access control

### File Naming Conventions

- **PascalCase** for React components (`Layout.js`, `Message.js`)
- **camelCase** for utilities and hooks (`useStore`, `validateEnv.js`)
- **kebab-case** for database migrations (`20240214102356_init.sql`)

### Import Patterns

- Use `~/` alias for root-level imports (configured in `jsconfig.json`)
- Relative imports for same-directory files
- Absolute imports from `lib/` for utilities
