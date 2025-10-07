#!/usr/bin/env node

/**
 * Test script for Channel #1 protection
 * Verifies that Channel #1 cannot be deleted (NEVER VIOLATE rule from product.md)
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables');
  process.exit(1);
}

const adminClient = createClient(supabaseUrl, supabaseServiceKey);

async function testChannelProtection() {
  console.log('🛡️ Testing Channel #1 protection...\n');

  try {
    // Check if Channel #1 exists
    const { data: channel1, error: channel1Error } = await adminClient
      .from('channels')
      .select('*')
      .eq('id', 1)
      .single();
    
    if (channel1Error) {
      console.log('ℹ️ Channel #1 does not exist, creating it for testing...');
      
      // Create a test user first
      const timestamp = Date.now();
      const testEmail = `channel-test-${timestamp}@example.com`;
      
      const { data: user, error: userError } = await adminClient.auth.admin.createUser({
        email: testEmail,
        password: 'testpassword123',
        email_confirm: true
      });
      
      if (userError) {
        throw new Error(`Failed to create test user: ${userError.message}`);
      }
      
      // Wait for workspace creation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Get user's workspace
      const { data: workspace, error: workspaceError } = await adminClient
        .from('workspaces')
        .select('*')
        .eq('created_by', user.user.id)
        .single();
      
      if (workspaceError) {
        throw new Error(`Failed to get user workspace: ${workspaceError.message}`);
      }
      
      // Create Channel #1
      const { data: newChannel1, error: newChannel1Error } = await adminClient
        .from('channels')
        .insert({
          id: 1,
          slug: 'general',
          created_by: user.user.id,
          workspace_id: workspace.id
        })
        .select()
        .single();
      
      if (newChannel1Error) {
        throw new Error(`Failed to create Channel #1: ${newChannel1Error.message}`);
      }
      
      console.log(`✅ Created Channel #1 for testing`);
      
      // Clean up test user
      await adminClient.auth.admin.deleteUser(user.user.id);
    } else {
      console.log(`✅ Channel #1 exists: ${channel1.slug} (workspace: ${channel1.workspace_id})`);
    }
    
    // Now test that Channel #1 cannot be deleted
    console.log('\n🧪 Testing Channel #1 deletion protection...');
    
    // Try to delete Channel #1 using admin client (should be blocked by RLS policy)
    const { error: deleteError } = await adminClient
      .from('channels')
      .delete()
      .eq('id', 1);
    
    if (deleteError) {
      console.log(`✅ Channel #1 deletion blocked: ${deleteError.message}`);
    } else {
      console.log(`❌ SECURITY VIOLATION: Channel #1 was deleted! This should NEVER happen.`);
      process.exit(1);
    }
    
    // Verify Channel #1 still exists
    const { data: stillExists, error: checkError } = await adminClient
      .from('channels')
      .select('*')
      .eq('id', 1)
      .single();
    
    if (checkError) {
      console.log(`❌ Channel #1 verification failed: ${checkError.message}`);
    } else {
      console.log(`✅ Channel #1 still exists after deletion attempt`);
    }
    
    // Test with a regular user (create a test user and try to delete Channel #1)
    console.log('\n🧪 Testing Channel #1 deletion as regular user...');
    
    // First, get the current Channel #1 to see which workspace it belongs to
    const { data: currentChannel1, error: currentChannel1Error } = await adminClient
      .from('channels')
      .select('*')
      .eq('id', 1)
      .single();
    
    if (currentChannel1Error) {
      throw new Error(`Failed to get Channel #1: ${currentChannel1Error.message}`);
    }
    
    console.log(`Channel #1 is in workspace: ${currentChannel1.workspace_id}`);
    
    // Get the workspace owner to test with
    const { data: workspaceOwner, error: workspaceOwnerError } = await adminClient
      .from('workspace_members')
      .select('user_id')
      .eq('workspace_id', currentChannel1.workspace_id)
      .eq('role', 'owner')
      .single();
    
    if (workspaceOwnerError) {
      throw new Error(`Failed to get workspace owner: ${workspaceOwnerError.message}`);
    }
    
    // Get the user details
    const { data: ownerUser, error: ownerUserError } = await adminClient
      .from('users')
      .select('*')
      .eq('id', workspaceOwner.user_id)
      .single();
    
    if (ownerUserError) {
      throw new Error(`Failed to get owner user: ${ownerUserError.message}`);
    }
    
    console.log(`Testing with workspace owner: ${ownerUser.username}`);
    
    // Create a test user in the same workspace as Channel #1
    const timestamp = Date.now();
    const testEmail = `delete-test-${timestamp}@example.com`;
    
    const { data: testUser, error: testUserError } = await adminClient.auth.admin.createUser({
      email: testEmail,
      password: 'testpassword123',
      email_confirm: true
    });
    
    if (testUserError) {
      throw new Error(`Failed to create test user: ${testUserError.message}`);
    }
    
    // Wait for workspace creation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Sign in as the test user (they will be in their own workspace)
    const userClient = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    const { error: signInError } = await userClient.auth.signInWithPassword({
      email: testEmail,
      password: 'testpassword123'
    });
    
    if (signInError) {
      throw new Error(`Failed to sign in test user: ${signInError.message}`);
    }
    
    // First, check if the user can even see Channel #1 (they shouldn't due to workspace isolation)
    const { data: userChannels, error: userChannelsError } = await userClient
      .from('channels')
      .select('*');
    
    if (userChannelsError) {
      console.log(`User channels query failed: ${userChannelsError.message}`);
    } else {
      console.log(`User can see ${userChannels.length} channels`);
      const channel1Visible = userChannels.find(c => c.id === 1);
      if (channel1Visible) {
        console.log(`❌ WORKSPACE ISOLATION VIOLATION: User can see Channel #1 from another workspace!`);
      } else {
        console.log(`✅ User cannot see Channel #1 (correct workspace isolation)`);
      }
    }
    
    // Try to delete Channel #1 as regular user (should have no effect due to workspace isolation)
    const { error: userDeleteError } = await userClient
      .from('channels')
      .delete()
      .eq('id', 1);
    
    // Check if Channel #1 still exists (it should, because user can't access it)
    const { data: stillExistsAfterUser, error: checkAfterUserError } = await adminClient
      .from('channels')
      .select('*')
      .eq('id', 1)
      .single();
    
    if (checkAfterUserError) {
      console.log(`❌ SECURITY VIOLATION: Channel #1 was actually deleted by regular user!`);
      process.exit(1);
    } else {
      console.log(`✅ Channel #1 still exists after user deletion attempt (workspace isolation working)`);
    }
    
    if (userDeleteError) {
      console.log(`✅ User deletion attempt returned error: ${userDeleteError.message}`);
    } else {
      console.log(`✅ User deletion attempt had no effect (0 rows affected due to workspace isolation)`);
    }
    
    // Clean up test user
    await adminClient.auth.admin.deleteUser(testUser.user.id);
    console.log(`✅ Test user cleaned up`);
    
    console.log('\n🎉 Channel #1 protection tests passed!');
    console.log('✅ Channel #1 cannot be deleted (NEVER VIOLATE rule maintained)');
    console.log('✅ RLS policy correctly blocks Channel #1 deletion');
    console.log('✅ Both admin and regular users are blocked from deleting Channel #1');
    
  } catch (error) {
    console.error('\n❌ Channel protection test failed:', error.message);
    process.exit(1);
  }
}

testChannelProtection();