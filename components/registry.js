/**
 * Component Registry
 * 
 * CRITICAL: Always check this registry before creating new components
 * 
 * Purpose:
 * - Discover existing components before creating duplicates
 * - Track component complexity and dependencies
 * - Document what components are used where
 * 
 * Usage:
 * ```bash
 * # Before creating a component, search registry:
 * grep -r "StatusBadge" components/registry.js
 * 
 * # If exists → reuse, don't recreate
 * # If not exists → create and add to registry
 * ```
 * 
 * See ADR-016 for rationale and guidelines
 */

export const componentRegistry = {
  /**
   * Tier 1: UI Primitives (Shadcn)
   * Auto-generated via CLI, never manually edited
   * Complexity: 1 (atomic)
   */
  primitives: {
    alert: { path: "~/components/ui/alert", complexity: 1 },
    avatar: { path: "~/components/ui/avatar", complexity: 1 },
    breadcrumb: { path: "~/components/ui/breadcrumb", complexity: 1 },
    button: { path: "~/components/ui/button", complexity: 1 },
    card: { path: "~/components/ui/card", complexity: 1 },
    collapsible: { path: "~/components/ui/collapsible", complexity: 1 },
    dialog: { path: "~/components/ui/dialog", complexity: 1 },
    dropdownMenu: { path: "~/components/ui/dropdown-menu", complexity: 1 },
    input: { path: "~/components/ui/input", complexity: 1 },
    label: { path: "~/components/ui/label", complexity: 1 },
    scrollArea: { path: "~/components/ui/scroll-area", complexity: 1 },
    separator: { path: "~/components/ui/separator", complexity: 1 },
    sheet: { path: "~/components/ui/sheet", complexity: 1 },
    sidebar: { path: "~/components/ui/sidebar", complexity: 1 },
    skeleton: { path: "~/components/ui/skeleton", complexity: 1 },
    textarea: { path: "~/components/ui/textarea", complexity: 1 },
    toast: { path: "~/components/ui/toast", complexity: 1 },
    toaster: { path: "~/components/ui/toaster", complexity: 1 },
    tooltip: { path: "~/components/ui/tooltip", complexity: 1 }
  },

  /**
   * Tier 1.5: Shared Compositions
   * Cross-feature components used in 2+ features
   * Complexity: 2-4 (composed from primitives)
   * 
   * Rules:
   * - Must be used in 2+ features
   * - Zero feature-specific logic
   * - Stable, well-tested API
   */
  shared: {
    // TODO: Add shared components as they are created
    // Example:
    // statusBadge: {
    //   path: "~/components/shared/StatusBadge",
    //   complexity: 2,
    //   composes: ["badge"],
    //   usedBy: ["chat", "auth"],
    //   description: "Consistent status display across features"
    // }
  },

  /**
   * Tier 1.75: Common Patterns
   * Reusable layout patterns
   * Complexity: 5-7 (orchestrates multiple components)
   * 
   * Rules:
   * - Common layout patterns (MasterDetail, Dashboard, Wizard)
   * - Configurable via props
   * - No feature-specific logic
   */
  patterns: {
    // TODO: Add patterns as they are created
    // Example:
    // masterDetail: {
    //   path: "~/components/patterns/MasterDetail",
    //   complexity: 6,
    //   composes: ["card", "scrollArea"],
    //   description: "List + detail view layout"
    // }
  },

  /**
   * Tier 2: Feature Components
   * Feature-specific components (not tracked in registry)
   * Complexity: 3-6 (feature-specific compositions)
   * 
   * Location: components/[feature]/components/
   * Export via: components/[feature]/index.js
   */

  /**
   * Tier 3: App-Level Components
   * Cross-feature orchestration (tracked for reference)
   * Complexity: 7-10 (orchestrates entire features)
   * 
   * Rules:
   * - Used in 2+ route files
   * - Orchestrates 2+ features
   * - Cannot live in any single feature folder
   */
  appLevel: {
    appSidebar: {
      path: "~/components/app-sidebar",
      complexity: 8,
      composes: ["sidebar", "channelList", "userFooter"],
      orchestrates: ["chat", "auth"],
      description: "Main application sidebar (ADR-015)"
    },
    userManagement: {
      path: "~/components/UserManagement",
      complexity: 9,
      composes: ["dialog", "dataTable", "form"],
      orchestrates: ["auth", "workspace"],
      description: "Workspace user management"
    }
  }
}

/**
 * Helper function to search registry
 * 
 * @param {string} searchTerm - Component name to search for
 * @returns {Array} Matching components
 */
export function searchRegistry(searchTerm) {
  const results = []
  const search = searchTerm.toLowerCase()

  // Search all tiers
  const tiers = ['primitives', 'shared', 'patterns', 'appLevel']
  
  tiers.forEach(tier => {
    Object.entries(componentRegistry[tier] || {}).forEach(([key, value]) => {
      if (key.toLowerCase().includes(search) || 
          value.description?.toLowerCase().includes(search)) {
        results.push({
          tier,
          name: key,
          ...value
        })
      }
    })
  })

  return results
}

/**
 * Helper function to check if component exists
 * 
 * @param {string} componentName - Component name to check
 * @returns {boolean} True if component exists in registry
 */
export function componentExists(componentName) {
  const results = searchRegistry(componentName)
  return results.length > 0
}

/**
 * Helper function to get component by name
 * 
 * @param {string} componentName - Component name
 * @returns {Object|null} Component info or null
 */
export function getComponent(componentName) {
  const results = searchRegistry(componentName)
  return results.length > 0 ? results[0] : null
}
