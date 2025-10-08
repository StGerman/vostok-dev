# Implementation Plan

Convert the feature design into a series of prompts for a code-generation LLM that will implement each step in a test-driven manner. Prioritize best practices, incremental progress, and early testing, ensuring no big jumps in complexity at any stage. Make sure that each prompt builds on the previous prompts, and ends with wiring things together. There should be no hanging or orphaned code that isn't integrated into a previous step. Focus ONLY on tasks that involve writing, modifying, or testing code.

## Task List

- [ ] 1. Create database migration and verify RLS policies
  - Create `supabase/migrations/YYYYMMDDHHMMSS_create_document_types.sql` with table, indexes, RLS policies, and real-time publication
  - Test migration runs successfully in local Supabase
  - Verify RLS policies work with admin and regular user accounts
  - _Requirements: 3.1, 3.2, 4.1, 4.2, 4.3, 5.1, 5.2, 5.3, 5.4_

- [ ] 2. Add API functions to Store.js
  - Implement `fetchDocumentTypes`, `createDocumentType`, `updateDocumentType`, `deleteDocumentType` functions
  - Add slug generation from document type name/title (lowercase, hyphens, no special chars)
  - Add proper error handling and input validation (trim whitespace)
  - Test functions work correctly with workspace isolation and admin permissions
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.1, 3.2, 4.1, 4.2, 5.3_

- [ ] 3. Create DocumentTypeList component with real-time subscription
  - Create `components/documents/components/DocumentTypeList.js` with loading skeleton
  - Implement real-time subscription with proper cleanup and scoped channel name
  - Add alphabetical sorting and empty state handling
  - Filter out pending deletions from display
  - _Requirements: 2.1, 2.2, 2.4, 2.5, 6.1_

- [ ] 4. Create DocumentTypeEditPanel component with form validation
  - Create `components/documents/components/DocumentTypeEditPanel.js` using Sheet component
  - Implement React Hook Form with Zod validation schema
  - Add create and edit modes with proper form reset
  - Handle form submission with loading states and error display
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.6, 3.1, 3.2, 3.3, 3.5, 6.2, 6.5_

- [ ] 5. Implement delete functionality with undo toast
  - Add delete button to DocumentTypeEditPanel (edit mode only)
  - Implement pending deletion state management with timeout
  - Add toast notification with undo functionality (5-second timeout)
  - Handle foreign key constraint violations with error toast and restoration
  - _Requirements: 1.5, 1.8, 1.9, 6.3_

- [ ] 6. Create documents feature index.js exports
  - Create `components/documents/index.js` with clean component exports
  - Ensure proper import/export pattern following ADR-016
  - _Requirements: Component organization_

- [ ] 7. Integrate DocumentTypeList into AppSidebar
  - Modify `components/app-sidebar.jsx` to replace Documents placeholder
  - Add state management for document types, loading, edit panel, and pending deletions
  - Implement real-time subscription with proper cleanup
  - Add admin-only create button via SidebarGroupAction
  - _Requirements: 2.1, 2.2, 2.4, 5.1, 5.2_

- [ ] 8. Wire up DocumentTypeEditPanel in AppSidebar
  - Add DocumentTypeEditPanel to AppSidebar with state management
  - Implement create and edit handlers with proper panel state
  - Handle panel close and form reset
  - Cancel pending deletions when opening another edit panel
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.6_

- [ ] 9. Create DocumentTypePage placeholder for filtered document list
  - Create `pages/documents/[slug].js` for displaying documents by type (slug-based routing)
  - Add placeholder page with breadcrumb navigation and "Coming soon" message
  - Reference document type by slug instead of ID for SEO-friendly URLs
  - _Requirements: 2.3_

- [ ] 10. Add comprehensive error handling and edge cases
  - Test and handle network errors with proper user feedback
  - Test component unmounting with subscription cleanup (no workspace switching yet)
  - Test concurrent operations and race conditions
  - Add error boundaries for component failures
  - _Requirements: 6.5_

- [ ] 11. Write unit tests for components and API functions
  - Test DocumentTypeList loading states and real-time updates
  - Test DocumentTypeEditPanel form validation and submission
  - Test API functions with mocked Supabase responses
  - Test error handling scenarios
  - _Requirements: Testing coverage_

- [ ] 12. Write integration tests for CRUD flows
  - Test complete create document type flow
  - Test complete edit document type flow  
  - Test complete delete with undo flow
  - Test admin vs regular user permissions
  - Test real-time updates across multiple browser windows
  - _Requirements: End-to-end functionality_