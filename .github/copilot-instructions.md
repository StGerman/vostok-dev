# Copilot Instructions - Next.js Slack Clone

## Architecture Overview

This is a **realtime chat application** built with Next.js and Supabase, implementing Slack-like functionality. The architecture follows a **centralized state pattern** with realtime subscriptions.

### Core Components

- **`lib/Store.js`**: Main data layer with Supabase client and realtime subscriptions
- **`lib/UserContext.js`**: User authentication state via React Context
- **`pages/_app.js`**: Global auth handling with JWT role extraction (`user.appRole`)
- **`pages/channels/[id].js`**: Dynamic channel pages with message display
- **`components/Layout.js`**: Sidebar navigation with channel management

## Key Patterns

### Supabase Integration

- Client configured in `lib/Store.js` with environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- **Real-time subscriptions** for `messages`, `channels`, and `users` tables
- JWT tokens contain `user_role` field extracted in `_app.js` as `user.appRole`

### State Management

- `useStore()` hook manages channels, messages, and users with Map for user caching
- Real-time updates via Postgres changes listeners (`postgres_changes` events)
- Messages automatically scroll to bottom on new message via `messagesEndRef`

### Authentication & Authorization

- Email-based auth with **role-based access control (RBAC)**
- Special email patterns: `+supaadmin@` → admin, `+supamod@` → moderator
- Channel deletion restricted to creator or admin (`channel.created_by === user.id || user.appRole === 'admin'`)
- Channel #1 (general) cannot be deleted

### Database Schema (Supabase)

- `users`: UUID primary key, references `auth.users`
- `channels`: Auto-increment ID, `slug` (unique), `created_by`
- `messages`: Links `user_id` and `channel_id` with cascade delete
- `user_roles`: Junction table for RBAC with `app_role` enum

## Development Workflows

### Local Development

```bash
npm run dev          # Start Next.js dev server
npm run build        # Production build
npm run start        # Production server
```

### Supabase Management

```bash
# Link to remote project
SUPABASE_ENV=production npx supabase link --project-ref <project-ref>
# Push schema changes
SUPABASE_ENV=production npx supabase db push
```

### Path Resolution

- Uses `~/*` alias pointing to project root (configured in `jsconfig.json`)
- Import example: `import Layout from '~/components/Layout'`

## Component Patterns

### Message Flow

1. User types in `MessageInput` component
2. Calls `addMessage(text, channelId, user.id)` from Store
3. Supabase INSERT triggers real-time event
4. `useStore` receives update and adds to local state
5. Messages re-render with author info from user Map

### Channel Management

- New channels: `addChannel(slugify(name), user.id)` with auto-slugification
- Delete channels: Admin/creator only, except channel #1
- Auto-redirect to channel #1 when current channel deleted

### User Presence

- User data cached in Map within `useStore` for performance
- Author info fetched on-demand for new message senders
- Real-time user updates propagated via subscription

## Styling & UI

- **Tailwind CSS** for styling with SCSS file (`styles/style.scss`)
- Layout: Fixed sidebar (20% max width) + flexible message area
- Responsive design with mobile considerations
- Auto-scroll behavior on new messages

## Environment Setup

- Vercel deployment with automatic Supabase integration
- Branch previews create isolated Supabase projects
- Environment variables auto-configured via Vercel integration
