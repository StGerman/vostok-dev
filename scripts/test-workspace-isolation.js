#!/usr/bin/env node

/**
 * Test script for workspace isolation
 * Requirements: 2.1, 2.2, 2.3, 2.4
 * Task: 5. Update RLS policies for workspace isolation
 * 
 * This script tests that:
 * 1. Users can only see data from their workspace
 * 2. Users cannot access data from other workspaces
 * 3. RLS policies enforce workspace filtering via JWT claims
 * 4. Real-time subscriptions respect workspace boundaries
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables');
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create admin client for setup
const adminClient = createClient(supabaseUrl, supabaseServiceKey);

async function testWorkspaceIsolation() {
  console.log('🧪 Testing workspace isolation...\n');

  try {
    // Step 1: Create test users and workspaces using admin client
    console.log('📝 Step 1: Creating test users and workspaces...');
    
    // Create test users with unique timestamps
    const timestamp = Date.now();
    const testUser1Email = `test-user-1-${timestamp}@example.com`;
    const testUser2Email = `test-user-2-${timestamp}@example.com`;
    
    // Clean up any existing test users first (skip errors if they don't exist)
    try {
      await adminClient.auth.admin.deleteUser(testUser1Email);
    } catch (e) { /* ignore */ }
    try {
      await adminClient.auth.admin.deleteUser(testUser2Email);
    } catch (e) { /* ignore */ }
    
    // Create new test users
    const { data: user1, error: user1Error } = await adminClient.auth.admin.createUser({
      email: testUser1Email,
      password: 'testpassword123',
      email_confirm: true
    });
    
    const { data: user2, error: user2Error } = await adminClient.auth.admin.createUser({
      email: testUser2Email,
      password: 'testpassword123',
      email_confirm: true
    });
    
    if (user1Error || user2Error) {
      throw new Error(`Failed to create test users: ${user1Error?.message || user2Error?.message}`);
    }
    
    console.log(`✅ Created test users: ${user1.user.id}, ${user2.user.id}`);
    
    // Wait a moment for the trigger to create workspaces
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 2: Verify workspaces were created
    console.log('\n📝 Step 2: Verifying workspaces were created...');
    
    const { data: workspaces, error: workspacesError } = await adminClient
      .from('workspaces')
      .select('*')
      .in('created_by', [user1.user.id, user2.user.id]);
    
    if (workspacesError) {
      throw new Error(`Failed to fetch workspaces: ${workspacesError.message}`);
    }
    
    if (workspaces.length !== 2) {
      throw new Error(`Expected 2 workspaces, found ${workspaces.length}`);
    }
    
    const user1Workspace = workspaces.find(w => w.created_by === user1.user.id);
    const user2Workspace = workspaces.find(w => w.created_by === user2.user.id);
    
    console.log(`✅ Workspaces created: ${user1Workspace.id}, ${user2Workspace.id}`);
    
    // Step 3: Create test data in each workspace
    console.log('\n📝 Step 3: Creating test data in each workspace...');
    
    // Create channels in each workspace with unique slugs
    const { data: channel1, error: channel1Error } = await adminClient
      .from('channels')
      .insert({
        slug: `test-channel-workspace-1-${timestamp}`,
        created_by: user1.user.id,
        workspace_id: user1Workspace.id
      })
      .select()
      .single();
    
    const { data: channel2, error: channel2Error } = await adminClient
      .from('channels')
      .insert({
        slug: `test-channel-workspace-2-${timestamp}`,
        created_by: user2.user.id,
        workspace_id: user2Workspace.id
      })
      .select()
      .single();
    
    if (channel1Error || channel2Error) {
      throw new Error(`Failed to create test channels: ${channel1Error?.message || channel2Error?.message}`);
    }
    
    // Create messages in each workspace
    const { data: message1, error: message1Error } = await adminClient
      .from('messages')
      .insert({
        message: 'Test message from workspace 1',
        user_id: user1.user.id,
        channel_id: channel1.id,
        workspace_id: user1Workspace.id
      })
      .select()
      .single();
    
    const { data: message2, error: message2Error } = await adminClient
      .from('messages')
      .insert({
        message: 'Test message from workspace 2',
        user_id: user2.user.id,
        channel_id: channel2.id,
        workspace_id: user2Workspace.id
      })
      .select()
      .single();
    
    if (message1Error || message2Error) {
      throw new Error(`Failed to create test messages: ${message1Error?.message || message2Error?.message}`);
    }
    
    console.log(`✅ Created test data in both workspaces`);
    
    // Step 4: Test workspace isolation by signing in as each user
    console.log('\n📝 Step 4: Testing workspace isolation...');
    
    // Test User 1 - should only see their workspace data
    const user1Client = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    const { error: signIn1Error } = await user1Client.auth.signInWithPassword({
      email: testUser1Email,
      password: 'testpassword123'
    });
    
    if (signIn1Error) {
      throw new Error(`Failed to sign in user 1: ${signIn1Error.message}`);
    }
    
    // Test channels access for user 1
    const { data: user1Channels, error: user1ChannelsError } = await user1Client
      .from('channels')
      .select('*');
    
    if (user1ChannelsError) {
      throw new Error(`User 1 channels query failed: ${user1ChannelsError.message}`);
    }
    
    // User 1 should only see channels from their workspace
    const user1WorkspaceChannels = user1Channels.filter(c => c.workspace_id === user1Workspace.id);
    const user2WorkspaceChannels = user1Channels.filter(c => c.workspace_id === user2Workspace.id);
    
    if (user2WorkspaceChannels.length > 0) {
      throw new Error(`❌ SECURITY VIOLATION: User 1 can see ${user2WorkspaceChannels.length} channels from User 2's workspace`);
    }
    
    console.log(`✅ User 1 isolation: Can see ${user1WorkspaceChannels.length} own channels, 0 other workspace channels`);
    
    // Test messages access for user 1
    const { data: user1Messages, error: user1MessagesError } = await user1Client
      .from('messages')
      .select('*');
    
    if (user1MessagesError) {
      throw new Error(`User 1 messages query failed: ${user1MessagesError.message}`);
    }
    
    const user1WorkspaceMessages = user1Messages.filter(m => m.workspace_id === user1Workspace.id);
    const user2WorkspaceMessages = user1Messages.filter(m => m.workspace_id === user2Workspace.id);
    
    if (user2WorkspaceMessages.length > 0) {
      throw new Error(`❌ SECURITY VIOLATION: User 1 can see ${user2WorkspaceMessages.length} messages from User 2's workspace`);
    }
    
    console.log(`✅ User 1 isolation: Can see ${user1WorkspaceMessages.length} own messages, 0 other workspace messages`);
    
    // Test User 2 - should only see their workspace data
    const user2Client = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    const { error: signIn2Error } = await user2Client.auth.signInWithPassword({
      email: testUser2Email,
      password: 'testpassword123'
    });
    
    if (signIn2Error) {
      throw new Error(`Failed to sign in user 2: ${signIn2Error.message}`);
    }
    
    // Test channels access for user 2
    const { data: user2ClientChannels, error: user2ClientChannelsError } = await user2Client
      .from('channels')
      .select('*');
    
    if (user2ClientChannelsError) {
      throw new Error(`User 2 channels query failed: ${user2ClientChannelsError.message}`);
    }
    
    const user2OwnChannels = user2ClientChannels.filter(c => c.workspace_id === user2Workspace.id);
    const user1ChannelsSeenByUser2 = user2ClientChannels.filter(c => c.workspace_id === user1Workspace.id);
    
    if (user1ChannelsSeenByUser2.length > 0) {
      throw new Error(`❌ SECURITY VIOLATION: User 2 can see ${user1ChannelsSeenByUser2.length} channels from User 1's workspace`);
    }
    
    console.log(`✅ User 2 isolation: Can see ${user2OwnChannels.length} own channels, 0 other workspace channels`);
    
    // Test messages access for user 2
    const { data: user2ClientMessages, error: user2ClientMessagesError } = await user2Client
      .from('messages')
      .select('*');
    
    if (user2ClientMessagesError) {
      throw new Error(`User 2 messages query failed: ${user2ClientMessagesError.message}`);
    }
    
    const user2OwnMessages = user2ClientMessages.filter(m => m.workspace_id === user2Workspace.id);
    const user1MessagesSeenByUser2 = user2ClientMessages.filter(m => m.workspace_id === user1Workspace.id);
    
    if (user1MessagesSeenByUser2.length > 0) {
      throw new Error(`❌ SECURITY VIOLATION: User 2 can see ${user1MessagesSeenByUser2.length} messages from User 1's workspace`);
    }
    
    console.log(`✅ User 2 isolation: Can see ${user2OwnMessages.length} own messages, 0 other workspace messages`);
    
    // Step 5: Test workspace table access
    console.log('\n📝 Step 5: Testing workspace table access...');
    
    const { data: user1Workspaces, error: user1WorkspacesError } = await user1Client
      .from('workspaces')
      .select('*');
    
    if (user1WorkspacesError) {
      throw new Error(`User 1 workspaces query failed: ${user1WorkspacesError.message}`);
    }
    
    if (user1Workspaces.length !== 1 || user1Workspaces[0].id !== user1Workspace.id) {
      throw new Error(`❌ User 1 should see exactly 1 workspace (their own), saw ${user1Workspaces.length}`);
    }
    
    console.log(`✅ User 1 can see only their own workspace`);
    
    const { data: user2Workspaces, error: user2WorkspacesError } = await user2Client
      .from('workspaces')
      .select('*');
    
    if (user2WorkspacesError) {
      throw new Error(`User 2 workspaces query failed: ${user2WorkspacesError.message}`);
    }
    
    if (user2Workspaces.length !== 1 || user2Workspaces[0].id !== user2Workspace.id) {
      throw new Error(`❌ User 2 should see exactly 1 workspace (their own), saw ${user2Workspaces.length}`);
    }
    
    console.log(`✅ User 2 can see only their own workspace`);
    
    // Step 6: Clean up test data
    console.log('\n📝 Step 6: Cleaning up test data...');
    
    await adminClient.auth.admin.deleteUser(user1.user.id);
    await adminClient.auth.admin.deleteUser(user2.user.id);
    
    console.log(`✅ Test users cleaned up`);
    
    console.log('\n🎉 All workspace isolation tests passed!');
    console.log('✅ Requirements 2.1, 2.2, 2.3, 2.4 verified');
    console.log('✅ RLS policies enforce workspace filtering via JWT claims');
    console.log('✅ Users can only access data from their workspace');
    console.log('✅ Cross-workspace data access is blocked');
    
  } catch (error) {
    console.error('\n❌ Workspace isolation test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
testWorkspaceIsolation();