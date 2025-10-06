---
inclusion: always
---

# Design Guidelines - Magical UI with Fastest Time to Market

## Core Stack - MANDATORY
- **Shadcn UI** + Radix primitives + Tailwind CSS v4
- **React Hook Form** for forms
- **Recharts** for data visualization  
- **React Window** for tables >500 rows

## Phase 1: Ship Defaults - Use Shadcn As-Is

### ALWAYS Use Shadcn Components
```jsx
// YES - Ship this immediately
<Button variant="default">Action</Button>
<Card className="p-4">Content</Card>
<Input placeholder="Search..." />
<Dialog>
  <DialogContent>Modal content</DialogContent>
</Dialog>

// NO - Don't customize or create custom components
<Button className="bg-custom-blue">Action</Button>
<div className="custom-card">Content</div>
```

### Required Shadcn Components to Install
```bash
# Install these components immediately for any UI work
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add input
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add skeleton
npx shadcn-ui@latest add form
```

## Animation Standards

### Easing 
```css
:root {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-fast: 200ms;
  --duration-moderate: 300ms;
}

/* Apply consistently */
.transition-all {
  transition-timing-function: var(--ease-out);
}
```

### Required Animations
```jsx
// Hover states - ALWAYS include
<Button className="transition-opacity duration-200 hover:opacity-80" />

<div className="animate-in fade-in-0 duration-300">
  {content}
</div>

// Loading states - ALWAYS show feedback
<div className={isLoading ? "opacity-50" : "opacity-100"}>
  {children}
</div>
```

## Optimistic UI Patterns 

### Instant Updates - NEVER Wait for Server
```jsx
const handleSave = async (data) => {
  // Update UI immediately - MAGIC!
  updateLocalState(data);
  toast.success("Saved");
  
  // Save in background
  try {
    await api.save(data);
  } catch (error) {
    // Revert only on failure
    revertLocalState();
    toast.error("Failed - retrying...");
    retry(data);
  }
};
```

### Loading Hierarchy - ALWAYS Show Something
```jsx
// Priority: Skeleton → Stale data → Spinner
if (isLoading && !data) return <Skeleton />;
if (data) return <DataTable data={data} />;
return <Spinner />;
```

## Real-time Chat UI Patterns

### Message Updates
```jsx
// Optimistic message sending
const sendMessage = async (content) => {
  const tempId = Date.now();
  
  // Show immediately with temp ID
  addOptimisticMessage({ id: tempId, content, sending: true });
  
  try {
    const result = await supabase.from('messages').insert({ content });
    // Real-time subscription will replace optimistic message
  } catch (error) {
    removeOptimisticMessage(tempId);
    toast.error("Message failed to send");
  }
};
```

### Channel Navigation
```jsx
// Instant channel switching
const switchChannel = (channelId) => {
  // Update UI immediately
  setActiveChannel(channelId);
  router.push(`/channels/${channelId}`, undefined, { shallow: true });
  
  // Load messages in background
  loadChannelMessages(channelId);
};
```

## Performance Rules - FAST BY DEFAULT

### Bundle Limits
- Initial JS: <200KB
- Lazy load components >50KB  
- Virtualize lists >500 items

### Implementation
```jsx
// Lazy load heavy components
const Charts = lazy(() => import('./Charts'));
const AIChat = lazy(() => import('./AIChat'));

// Virtualize large lists
{items.length > 500 ? (
  <VirtualList items={items} />
) : (
  <SimpleList items={items} />
)}
```

## Layout Patterns - MOBILE FIRST

### Responsive Breakpoints
```css
/* Mobile-first only */
sm: 640px   /* Tablets */
md: 768px   /* Desktop */  
lg: 1024px  /* Wide */
```

### Shadcn Layout Components
```jsx
// Use Shadcn layout primitives
<div className="container mx-auto p-4">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <Card className="col-span-2">Main content</Card>
    <Card>Sidebar</Card>
  </div>
</div>
```

## Accessibility Minimums - SHADCN COMPLIANT

1. **Contrast**: 4.5:1 (Shadcn defaults comply)
2. **Keyboard**: Everything tabbable (Radix handles this)
3. **Screen readers**: Semantic HTML + aria-labels (Built-in)
4. **Touch targets**: 44px minimum (Shadcn defaults)

## Testing Checklist - BEFORE EVERY DEPLOY

- [ ] Tab through entire flow
- [ ] Check loading states  
- [ ] Test optimistic updates
- [ ] Verify animations work
- [ ] Test on mobile device
- [ ] Check real-time updates

## STRICT RULES - NO EXCEPTIONS

### What NOT to Do
❌ Custom color schemes (use Shadcn theme)
❌ Custom fonts (use Shadcn defaults)
❌ Novel UI patterns (use Shadcn components)
❌ Complex custom layouts (use Shadcn primitives)
❌ Custom form components (use React Hook Form + Shadcn)
❌ Custom loading spinners (use Shadcn Skeleton)

### What to ALWAYS Do  
✅ Use Shadcn components as-is
✅ Implement optimistic updates
✅ Add smooth animations
✅ Show instant feedback
✅ Make it mobile responsive
✅ Ship fast, iterate later

## Magic User Experience Goals

1. **Zero perceived loading time** - Optimistic updates everywhere
2. **Buttery smooth animations** - 60fps transitions
3. **Instant feedback** - Every action shows immediate response
4. **Mobile-first design** - Works perfectly on phones
5. **Accessible by default** - Shadcn handles this
6. **Ship in days, not weeks** - Use defaults, customize later