# Requirements Document

## Introduction

This feature enables users to create, edit, delete, and view document types within the application. Document types serve as categories for organizing documents and include metadata such as a name, system prompt for AI embedding generation, and a count of associated documents. All document types are displayed in the sidebar's Documents section for easy access and management.

## Requirements

### Requirement 1: Document Type CRUD Operations

**User Story:** As a workspace member, I want to create, edit, and delete document types, so that I can organize my documents into meaningful categories with custom AI prompts.

#### Acceptance Criteria

1. WHEN a user clicks "Create Document Type" THEN the system SHALL display an Edit Panel on the right side with fields for name and system prompt
2. WHEN a user submits a valid document type form THEN the system SHALL save the document type to the database, close the Edit Panel, and display it in the sidebar
3. WHEN a user clicks "Edit" on a document type THEN the system SHALL display an Edit Panel on the right side with a pre-filled form containing the current name and system prompt
4. WHEN a user updates a document type THEN the system SHALL save the changes, close the Edit Panel, and update the sidebar display in real-time
5. WHEN a user clicks "Delete" on a document type THEN the system SHALL optimistically remove it from the sidebar and show an undo toast notification
6. WHEN a user clicks "Cancel" in the Edit Panel THEN the system SHALL close the panel without saving changes
7. WHEN the undo timeout expires (5 seconds) without user action THEN the system SHALL execute the deletion
8. WHEN a user clicks "Undo" in the toast THEN the system SHALL restore the document type and cancel the deletion
9. IF a document type contains documents THEN the system SHALL restore it to the sidebar and show an error toast notification

### Requirement 2: Document Type Display in Sidebar

**User Story:** As a workspace member, I want to see all document types listed in the sidebar, so that I can quickly navigate to different document categories.

#### Acceptance Criteria

1. WHEN the sidebar loads THEN the system SHALL display a "Documents" section with all document types for the current workspace
2. WHEN displaying a document type THEN the system SHALL show the name with a file icon
3. WHEN a user clicks on a document type THEN the system SHALL navigate to a page showing all documents of that type
4. WHEN a document type is created, updated, or deleted THEN the system SHALL update the sidebar display via real-time subscription
5. WHEN the sidebar is loading THEN the system SHALL display skeleton loading states

### Requirement 3: Document Type Validation

**User Story:** As a workspace member, I want document type names to be unique and validated, so that I can avoid confusion and maintain data integrity.

#### Acceptance Criteria

1. WHEN a user submits a document type form THEN the system SHALL validate that the name is not empty
2. WHEN a user submits a document type form THEN the system SHALL validate that the name is unique within the workspace
3. IF the name already exists THEN the system SHALL display an error message and prevent submission
4. WHEN a user submits a document type form THEN the system SHALL validate that the system prompt is not empty
5. IF validation fails THEN the system SHALL display specific error messages for each field

### Requirement 4: Workspace Isolation for Document Types

**User Story:** As a workspace member, I want to only see and manage document types within my workspace, so that my data remains isolated from other workspaces.

#### Acceptance Criteria

1. WHEN a user creates a document type THEN the system SHALL associate it with the user's current workspace via JWT claims
2. WHEN a user views document types THEN the system SHALL only display document types belonging to their workspace
3. WHEN a user attempts to access a document type from another workspace THEN the system SHALL deny access via RLS policies
4. WHEN real-time subscriptions update document types THEN the system SHALL only receive updates for the user's workspace

### Requirement 5: Permission-Based Document Type Management

**User Story:** As a workspace admin, I want to control who can create, edit, and delete document types, so that I can maintain organizational structure.

#### Acceptance Criteria

1. WHEN a regular user views document types THEN the system SHALL display read-only access without edit/delete buttons
2. WHEN a workspace admin views document types THEN the system SHALL display create, edit, and delete controls
3. WHEN a user attempts to modify a document type without permissions THEN the system SHALL deny the action via RLS policies
4. WHEN determining permissions THEN the system SHALL use the role detection pattern from ADR-008

### Requirement 6: Loading States and User Feedback

**User Story:** As a workspace member, I want to see loading indicators during operations, so that I know the system is processing my request.

#### Acceptance Criteria

1. WHEN the sidebar is loading document types THEN the system SHALL display skeleton loading states
2. WHEN a user submits a form THEN the system SHALL disable the form and show a loading indicator on the submit button
3. WHEN a deletion is pending THEN the system SHALL show a toast notification with an undo button
4. WHEN an operation completes THEN the system SHALL close the panel and update the UI via real-time subscription
5. WHEN an error occurs THEN the system SHALL display a specific error message and allow the user to retry
