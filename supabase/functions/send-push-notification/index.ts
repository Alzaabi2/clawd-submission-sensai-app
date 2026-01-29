// Supabase Edge Function to send Expo push notifications
// Deploy this function to Supabase: https://supabase.com/docs/guides/functions

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const EXPO_PUSH_ENDPOINT = 'https://exp.host/--/api/v2/push/send'

interface PushNotificationRequest {
  userIds: string[]
  title: string
  body: string
  data?: Record<string, any>
  sound?: string | null
  badge?: number
  priority?: 'default' | 'normal' | 'high'
  channelId?: string
}

interface ExpoPushMessage {
  to: string
  sound: string | null
  title: string
  body: string
  data?: Record<string, any>
  badge?: number
  priority?: string
  channelId?: string
}

serve(async (req) => {
  try {
    // Only allow POST requests
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Parse request body
    const requestBody: PushNotificationRequest = await req.json()
    const { 
      userIds, 
      title, 
      body, 
      data = {}, 
      sound = 'default',
      badge,
      priority = 'high',
      channelId = 'training-reminders'
    } = requestBody

    // Validate required fields
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return new Response(
        JSON.stringify({ error: 'userIds array is required and must not be empty' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!title || !body) {
      return new Response(
        JSON.stringify({ error: 'title and body are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Fetch push tokens for the specified users
    const { data: tokens, error: fetchError } = await supabase
      .from('push_tokens')
      .select('push_token, device_type, user_id')
      .in('user_id', userIds)
      .gte('updated_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()) // Only tokens updated in last 90 days

    if (fetchError) {
      console.error('Error fetching push tokens:', fetchError)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch push tokens', details: fetchError.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!tokens || tokens.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'No push tokens found for specified users',
          sent: 0
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Prepare messages for Expo Push API
    const messages: ExpoPushMessage[] = tokens.map((token) => ({
      to: token.push_token,
      sound: sound,
      title,
      body,
      data,
      priority,
      channelId: token.device_type === 'android' ? channelId : undefined,
      ...(badge !== undefined && { badge })
    }))

    // Send notifications to Expo Push API
    const response = await fetch(EXPO_PUSH_ENDPOINT, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    })

    const result = await response.json()

    // Check for errors in Expo response
    const hasErrors = result.data?.some((item: any) => 
      item.status === 'error' || item.details?.error
    )

    // Update last_used_at for successfully sent tokens
    const successfulTokens = tokens.map(t => t.push_token)
    if (successfulTokens.length > 0) {
      await supabase
        .from('push_tokens')
        .update({ last_used_at: new Date().toISOString() })
        .in('push_token', successfulTokens)
    }

    return new Response(
      JSON.stringify({
        success: !hasErrors,
        sent: messages.length,
        expoResponse: result,
        message: hasErrors 
          ? 'Some notifications failed to send' 
          : 'Notifications sent successfully'
      }),
      { 
        status: hasErrors ? 207 : 200,
        headers: { 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
