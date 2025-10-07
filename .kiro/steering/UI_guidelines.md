---
inclusion: always
---

# UI Design & Component Guidelines

_This document implements decisions from [ADR-001: UI Framework Choice](../docs/adr/adr-001-ui-framework-choice.md) and [ADR-003: No Optimistic Updates](../docs/adr/adr-003-no-optimistic-updates.md)_

## Component Library Standards

### Primary Stack

- **Shadcn UI** components (use as-is, no customization)
- **Tailwind CSS** for styling (existing v3.3.2 setup)
- **React Hook Form** for all form handling
- **SCSS** for global styles only (`styles/style.scss`)

### Component Usage Rules

```jsx
// CORRECT - Use Shadcn components directly
<Button variant="default">Save</Button>
<Card className="p-4">Content</Card>
<Input placeholder="Enter message..." />

// INCORRECT - Don't create custom variants
<Button className="bg-blue-500 custom-style">Save</Button>
<div className="custom-card-style">Content</div>
```

### Required Shadcn Components

Install these for any UI work:

```bash
npx shadcn-ui@latest add button card input dialog toast skeleton form
```

## Animation & Interaction Standards

### Consistent Timing

```css
/* Use these exact values */
--duration-fast: 200ms;
--duration-moderate: 300ms;
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
```

### Required UI Feedback

```jsx
// Loading states - always show feedback
<div className={isLoading ? "opacity-50" : "opacity-100"}>
  {children}
</div>

// Hover states - always include
<Button className="transition-opacity duration-200 hover:opacity-80">
  Action
</Button>
```

## Real-time Chat UI Patterns

### Message Handling

```jsx
// Pattern for real-time message updates (see ADR-003 for rationale)
const sendMessage = async content => {
  const messageText = content;
  setValue(""); // Clear input immediately
  setIsSending(true);

  try {
    await supabase.from("messages").insert({ content });
    // Real-time subscription handles UI updates (~100-200ms)
  } catch (error) {
    toast.error("Failed to send message");
    setValue(messageText); // Restore on failure
  } finally {
    setIsSending(false);
  }
};
```

### Channel Navigation

```jsx
// Instant channel switching pattern
const switchChannel = channelId => {
  setActiveChannel(channelId);
  router.push(`/channels/${channelId}`, undefined, { shallow: true });
  loadChannelMessages(channelId); // Background load
};
```

## Layout & Responsive Design

### Mobile-First Breakpoints

```css
sm: 640px   /* Tablets */
md: 768px   /* Desktop */
lg: 1024px  /* Wide screens */
```

### Layout Patterns

```jsx
// Standard responsive layout
<div className="container mx-auto p-4">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <Card className="col-span-2">Main content</Card>
    <Card>Sidebar</Card>
  </div>
</div>
```

## Performance Requirements

### Bundle Size Limits

- Initial JS bundle: <200KB
- Lazy load components >50KB
- Virtualize lists >500 items

### Implementation

```jsx
// Lazy loading pattern
const HeavyComponent = lazy(() => import("./HeavyComponent"));

// List virtualization
{
  items.length > 500 ? <VirtualList items={items} /> : <SimpleList items={items} />;
}
```

## Accessibility Standards

All Shadcn components include built-in accessibility:

- 4.5:1 contrast ratio (automatic)
- Keyboard navigation (Radix primitives)
- Screen reader support (semantic HTML + ARIA)
- 44px minimum touch targets

## Strict Implementation Rules

### Never Do

- Custom color schemes (use Shadcn theme)
- Custom component variants (use provided props)
- Novel UI patterns (stick to Shadcn components)
- Custom form components (use React Hook Form + Shadcn)

### Always Do

- Use Shadcn components as-is
- Implement real-time updates via Supabase subscriptions
- Add loading states and user feedback
- Test on mobile devices
- Follow mobile-first responsive design

## Testing Checklist

Before any UI changes:

- [ ] Keyboard navigation works
- [ ] Loading states display correctly
- [ ] Real-time updates function
- [ ] Mobile responsive design
- [ ] Animations are smooth (60fps)

## Layout Specifications

**Container:**

- Full viewport height with vertical centering
- Horizontal padding: `p-4` (16px) for mobile breathing room
- Max width: `max-w-md` (448px) - proven optimal for form readability

**Card Component:**

- Full width on mobile: `w-full`
- Constrained on desktop: `max-w-md`
- Default Shadcn card styling (no overrides)
- Natural shadow and border radius from defaults

**Spacing:**

- Card padding: Shadcn defaults (no override needed)

**Field Requirements:**

- Always pair `Label` with `Input` (accessibility)
- Use semantic `htmlFor` and `id` matching
- Include `autoComplete` attributes (browser convenience)
- Error messages use `text-destructive` color (Shadcn default red)
- Placeholder text is hint, not instruction

**Button Specifications:**

- Full width: `w-full` (mobile-friendly tap targets)
- Primary action: `variant="default"` (implied if omitted)
- Secondary action: `variant="outline"` (visual hierarchy)
- Spacing between: `space-y-3` (12px)
- Loading state: Loader2 icon + text, NOT just spinner
- Disabled state: Automatic via Shadcn (no custom styling)

**Alert Guidelines:**

- Use sparingly - don't clutter the form
- Icons are optional but helpful for scanning
- `variant="destructive"` for errors only
- Default variant for success/info
- Keep messages concise - one sentence preferred

### Typography Scale (Shadcn Defaults)

**DO NOT OVERRIDE - Use as-is:**

- Card title: Default Shadcn CardTitle styling
- Card description: Default CardDescription (muted color)
- Form labels: Default Label component
- Input text: Default Input component
- Error messages: `text-sm text-destructive`
- Helper text: `text-sm text-muted-foreground`

### Responsive Behavior

**No breakpoint-specific styling needed** - Tailwind's responsive utilities handle it

### Color Usage (Defaults Only)

**Allowed Shadcn colors:**

- `text-destructive` - Error messages
- `text-muted-foreground` - Helper text, descriptions
- Default text color - Everything else

**DO NOT use:**

- Custom hex colors
- Custom CSS variables
- Tailwind color palette directly (blue-500, red-600, etc)
- Gradient backgrounds
- Custom shadows
