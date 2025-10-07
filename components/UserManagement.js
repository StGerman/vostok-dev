import React, { useState, useEffect, useContext } from 'react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { useToast } from '~/hooks/use-toast'
import { supabase } from '~/lib/Store'
import UserContext from '~/lib/UserContext'
import { Edit2, Save, X } from 'lucide-react'

/**
 * User Management component for workspace owners
 * Requirements: 3.1, 3.2, 3.3, 3.4, 6.1, 6.2, 6.3, 6.4
 * See ADR-009 for workspace context in JWT claims
 * See ADR-001 for UI framework choice (Shadcn components)
 * See ADR-006 for component architecture patterns
 */
export default function UserManagement() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [workspaceMembers, setWorkspaceMembers] = useState([])
  const [workspaceName, setWorkspaceName] = useState('')
  const [workspaceId, setWorkspaceId] = useState('')
  const [isEditingName, setIsEditingName] = useState(false)
  const [editedName, setEditedName] = useState('')
  const [renamingLoading, setRenamingLoading] = useState(false)
  const { user } = useContext(UserContext)
  const { toast } = useToast()

  // Check if current user is workspace owner and load workspace data
  useEffect(() => {
    let memberSubscription = null

    const checkOwnershipAndLoadData = async () => {
      if (!user?.id) return

      try {
        // Check if user is workspace owner
        const { data: membership, error: membershipError } = await supabase
          .from('workspace_members')
          .select('role, workspace_id, workspaces!inner(name)')
          .eq('user_id', user.id)
          .single()

        if (membershipError) {
          console.error('Error checking membership:', membershipError)
          return
        }

        const isWorkspaceOwner = membership?.role === 'owner'
        setIsOwner(isWorkspaceOwner) // See ADR-008 for role-based authorization pattern
        setWorkspaceName(membership?.workspaces?.name || '')
        setWorkspaceId(membership?.workspace_id || '')
        setEditedName(membership?.workspaces?.name || '')

        if (isWorkspaceOwner) {
          // Load workspace members
          const { data: members, error: membersError } = await supabase
            .from('workspace_members')
            .select(`
              id,
              role,
              joined_at,
              users!inner(id, username)
            `)
            .eq('workspace_id', membership.workspace_id)
            .order('joined_at', { ascending: true })

          if (membersError) {
            console.error('Error loading members:', membersError)
          } else {
            setWorkspaceMembers(members || [])
          }

          // Set up real-time subscription for workspace member changes
          // See ADR-007 for real-time subscription strategy
          // See ADR-003 for no optimistic updates - wait for real-time response
          memberSubscription = supabase
            .channel('workspace_member_changes')
            .on(
              'postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: 'workspace_members',
                filter: `workspace_id=eq.${membership.workspace_id}`
              },
              async () => {
                // Reload members when changes occur
                const { data: updatedMembers } = await supabase
                  .from('workspace_members')
                  .select(`
                    id,
                    role,
                    joined_at,
                    users!inner(id, username)
                  `)
                  .eq('workspace_id', membership.workspace_id)
                  .order('joined_at', { ascending: true })

                if (updatedMembers) {
                  setWorkspaceMembers(updatedMembers)
                }
              }
            )
            .subscribe()
        }
      } catch (err) {
        console.error('Error in checkOwnershipAndLoadData:', err)
      }
    }

    checkOwnershipAndLoadData()

    // Cleanup subscription on unmount
    return () => {
      if (memberSubscription) {
        memberSubscription.unsubscribe()
      }
    }
  }, [user?.id])

  /**
   * Add user to workspace with comprehensive error handling
   * Requirements: 3.2, 3.3, 6.1, 6.2, 6.3, 6.4
   */
  const addUser = async () => {
    if (!email.trim()) {
      setError('Please enter an email address')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Find target user by email (username field stores email)
      const { data: targetUser, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('username', email.trim())
        .single()

      // Requirement 6.1: User not found error
      if (userError || !targetUser) {
        throw new Error('User not found. They must sign up first.')
      }

      // Check if user already has workspace membership
      const { data: existingMembership, error: membershipError } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', targetUser.id)
        .single()

      if (membershipError && membershipError.code !== 'PGRST116') {
        // PGRST116 is "not found" which is expected for new users
        throw new Error('Error checking user membership')
      }

      if (existingMembership) {
        // Get current user's workspace_id from their membership
        const { data: currentUserMembership } = await supabase
          .from('workspace_members')
          .select('workspace_id')
          .eq('user_id', user.id)
          .single()

        if (existingMembership.workspace_id === currentUserMembership?.workspace_id) {
          // Requirement 6.3: User already in current workspace
          throw new Error('User already in this workspace')
        } else {
          // Requirement 6.2: User already belongs to another workspace
          throw new Error('User already belongs to workspace')
        }
      }

      // Get current user's workspace_id to add the new user to
      const { data: currentUserMembership } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id)
        .single()

      if (!currentUserMembership) {
        throw new Error('Unable to determine your workspace')
      }

      // Add user to workspace
      const { error: insertError } = await supabase
        .from('workspace_members')
        .insert({
          workspace_id: currentUserMembership.workspace_id,
          user_id: targetUser.id,
          role: 'member'
        })

      if (insertError) {
        console.error('Insert error:', insertError)
        throw new Error('Failed to add user to workspace')
      }

      // Success - clear form and show success message
      setEmail('')
      toast({
        title: "User added successfully",
        description: "They will need to log out and log back in to access the workspace.",
      })

      // Reload workspace members
      const { data: updatedMembers } = await supabase
        .from('workspace_members')
        .select(`
          id,
          role,
          joined_at,
          users!inner(id, username)
        `)
        .eq('workspace_id', currentUserMembership.workspace_id)
        .order('joined_at', { ascending: true })

      if (updatedMembers) {
        setWorkspaceMembers(updatedMembers)
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Rename workspace functionality for owners
   * Requirements: 1.5 - workspace rename functionality
   */
  const handleRenameWorkspace = async () => {
    if (!editedName.trim()) {
      setError('Workspace name cannot be empty')
      return
    }

    if (editedName.trim() === workspaceName) {
      setIsEditingName(false)
      return
    }

    setRenamingLoading(true)
    setError('')

    try {
      const { error: updateError } = await supabase
        .from('workspaces')
        .update({ name: editedName.trim() })
        .eq('id', workspaceId)

      if (updateError) {
        throw new Error('Failed to rename workspace')
      }

      setWorkspaceName(editedName.trim())
      setIsEditingName(false)
      toast({
        title: "Workspace renamed",
        description: `Workspace renamed to "${editedName.trim()}"`,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setRenamingLoading(false)
    }
  }

  const handleCancelRename = () => {
    setEditedName(workspaceName)
    setIsEditingName(false)
    setError('')
  }

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault()
    addUser()
  }

  // Requirement 3.1: Only workspace owners can access user management
  // See ADR-008 for authentication & role management rationale
  if (!isOwner) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">User Management</h2>
          <p className="text-muted-foreground">Only workspace owners can manage users</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto"> {/* See ADR-002 for mobile-first responsive design */}
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-semibold mb-2">Workspace Management</h2>
          <p className="text-muted-foreground">
            Manage your workspace and team members
          </p>
        </div>

        {/* Workspace Display and Rename - Requirements: 1.5, 3.1 */}
        <div className="border rounded-lg p-4">
          <h3 className="text-lg font-medium mb-4">Workspace Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Workspace Name
              </label>
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    placeholder="Enter workspace name"
                    disabled={renamingLoading}
                    className="flex-1" // See ADR-001 for Shadcn UI component usage
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleRenameWorkspace()
                      } else if (e.key === 'Escape') {
                        handleCancelRename()
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    onClick={handleRenameWorkspace}
                    disabled={renamingLoading || !editedName.trim()}
                  >
                    {renamingLoading ? (
                      <span className="animate-spin">⏳</span>
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancelRename}
                    disabled={renamingLoading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                  <span className="font-medium">{workspaceName}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditingName(true)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Add User Form - Requirements 3.2, 3.3 */}
        <div className="border rounded-lg p-4">
          <h3 className="text-lg font-medium mb-4">Add User</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter user email"
                disabled={loading}
                className={error ? 'border-destructive' : ''} // See ADR-001 for Shadcn UI styling
              />
              {/* Requirement 6.1, 6.2, 6.3, 6.4: Display appropriate error messages */}
              {error && (
                <p className="text-sm text-destructive mt-2">{error}</p>
              )}
            </div>
            <Button 
              type="submit" 
              disabled={loading || !email.trim()}
              className="w-full sm:w-auto" // See ADR-002 for mobile-first responsive approach
            >
              {loading ? 'Adding...' : 'Add User'}
            </Button>
          </form>
        </div>

        {/* Current Members List */}
        <div className="border rounded-lg p-4">
          <h3 className="text-lg font-medium mb-4">Current Members</h3>
          {workspaceMembers.length === 0 ? (
            <p className="text-muted-foreground">No members found</p>
          ) : (
            <div className="space-y-2">
              {workspaceMembers.map((member) => (
                <div 
                  key={member.id} 
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-md"
                >
                  <div>
                    <p className="font-medium">{member.users.username}</p>
                    <p className="text-sm text-muted-foreground">
                      {member.role === 'owner' ? 'Owner' : 'Member'} • 
                      Joined {new Date(member.joined_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {member.role === 'owner' && (
                      <span className="bg-primary/10 text-primary px-2 py-1 rounded-md text-xs">
                        Owner
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}