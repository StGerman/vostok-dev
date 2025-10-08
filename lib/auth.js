/**
 * Authentication helper functions for error handling and redirect logic
 * Implements requirements 3.1, 3.2, and 3.7 from shadcn-auth-ui spec
 * See ADR-012 for slug-based routing strategy implementation
 */

/**
 * Get user-friendly error message from authentication errors
 * Handles network, auth, and generic error scenarios
 *
 * @param {Error|Object} error - Error object from Supabase auth or network
 * @returns {string} User-friendly error message
 */
export const getErrorMessage = error => {
  // Check network connectivity first
  if (!navigator.onLine) return "No internet connection";

  // Network/fetch errors
  if (error.message?.includes("fetch")) return "Connection failed. Try again";

  // Authentication errors
  if (error.status === 401) return "Invalid email or password";

  // Email confirmation errors
  if (error.message?.includes("Email not confirmed")) {
    return "Check your email for confirmation link";
  }

  // Generic fallback
  return "Something went wrong. Please try again";
};

/**
 * Get redirect URL after successful authentication
 * Implements 2-level fallback: lastVisited → defaultChannel → /channels/general
 * Based on Requirement 0 redirect fallback logic
 *
 * IMPORTANT: Returns slug-based paths per ADR-012 (e.g., '/channels/general', not '/channels/1')
 * All channel redirects use slugs for deployment safety and better UX
 *
 * @param {Object} user - User object from Supabase auth (lastVisitedChannel should be slug-based path)
 * @param {Object} workspace - Workspace object with default channel info (defaultChannel should be slug-based path)
 * @returns {string} Slug-based redirect URL path (e.g., '/channels/general')
 */
export const getRedirect = (user, workspace) => {
  // Priority 1: User's last visited channel (slug-based path like '/channels/general')
  if (user?.lastVisitedChannel) {
    return user.lastVisitedChannel;
  }

  // Priority 2: Workspace default channel (slug-based path)
  if (workspace?.defaultChannel) {
    return workspace.defaultChannel;
  }

  // Priority 3: Fallback to /channels/general (guaranteed default slug per ADR-012)
  return "/channels/general";
};
