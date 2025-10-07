# Implementation Plan

- [x] 1. Create workspace tables

  - Create workspaces table with proper constraints and indexes
  - Create workspace_members table with single workspace constraint
  - Create unique(user_id) constraint to enforce Requirement 5.1-5.4
  - Enable RLS on new tables
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Migrate existing users to workspaces

  - Create default workspace for each existing user
  - Add each user as owner of their workspace
  - Verify all users have workspaces before proceeding
  - _Requirements: 4.1, 4.2_

- [x] 3. Add workspace_id columns and migrate data

  - Add nullable workspace_id columns to channels and messages tables
  - Populate workspace_id for all existing channels and messages
  - Handle orphaned data (messages in channels not owned by message author)
  - Make workspace_id columns non-nullable and add indexes
  - _Requirements: 4.3, 4.4_

- [x] 4. Verify migration integrity

  - Run verification queries:
    - Check all users have exactly one workspace membership
    - Verify no null workspace_id values in channels/messages
    - Confirm no orphaned foreign key references
  - Manually verify all users have exactly one workspace
  - Verify all channels and messages have valid workspace_id
  - Check data consistency and relationships
  - _Requirements: 4.4_

- [x] 5. Update RLS policies for workspace isolation

  - Drop existing RLS policies that don't include workspace filtering
  - Create new RLS policies for all tables with workspace filtering using JWT claims
  - Create RLS policies for workspaces and workspace_members tables
  - Create update policy for workspaces table to support rename (step 9)
  - Test workspace isolation with multiple test users
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 6. Update authentication system with workspace context

  - Extend custom_access_token_hook to include workspace_id in JWT claims
  - Update handle_new_user trigger to create workspace and add user as owner
  - Grant necessary permissions to supabase_auth_admin role
  - Add tables to realtime publication
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 7. Create user management interface for workspace owners

  - Build UserManagement component with owner validation
  - Implement addUser function with comprehensive error handling
  - Add user addition form with email input and validation
  - Display appropriate error messages for all failure cases
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 6.1, 6.2, 6.3, 6.4_

- [x] 8. Update existing components to handle workspace context

  - Verify Store.js data operations work with workspace-filtered RLS policies
  - Update any direct Supabase queries outside Store.js to respect workspace boundaries
  - Test real-time subscriptions automatically filter by workspace via RLS
  - Verify ChannelList, MessageList, and other data-displaying components work correctly
  - Check that addChannel, addMessage functions work with workspace context from JWT
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 9. Add workspace display and management UI

  - Show current workspace name in the interface
  - Add workspace rename functionality for owners
  - Display workspace member list for owners
  - _Requirements: 1.5, 3.1_

- [ ]\* 10. Create comprehensive test suite
  - [x] 10.1 Write unit tests for workspace creation and user management functions
  - [x] 10.2 Write integration tests for signup flow with workspace creation
  - [ ] 10.3 Write security tests to verify workspace isolation
    - Test direct SQL injection attempts to bypass workspace_id filtering
    - Verify RLS blocks cross-workspace queries by inspecting query plans
    - Test real-time subscriptions don't leak data across workspaces
    - Attempt to manipulate JWT workspace_id claim and verify rejection
    - Test URL manipulation to access other workspace data
  - [ ]\* 10.4 Write tests for all error handling scenarios in user management
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 6.1, 6.2, 6.3, 6.4_
