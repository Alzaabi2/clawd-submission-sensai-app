# Push Notifications Setup Guide

This guide explains how to set up both local and remote push notifications for the SubmissionSensAI app.

## Overview

The app now supports two types of notifications:

1. **Local Notifications**: Daily 8pm training reminders scheduled on the device
2. **Remote Push Notifications**: Server-triggered notifications sent via Expo Push Notifications

## Prerequisites

- Physical iOS or Android device (push notifications don't work on simulators)
- Supabase project set up
- Expo account and project configured

## Setup Steps

### 1. Apply Database Migration

Run the migration to create the `push_tokens` table in your Supabase database:

```bash
# Using Supabase CLI
supabase db push

# Or manually execute the SQL file
# Open Supabase Dashboard → SQL Editor → New Query
# Copy and paste the contents of:
# migrations/20240113000000_create_push_tokens.sql
```

This creates:
- `push_tokens` table to store device tokens
- RPC functions for querying tokens
- Row Level Security policies

### 2. Deploy Supabase Edge Function

Deploy the Edge Function to send push notifications:

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Deploy the function
supabase functions deploy send-push-notification
```

### 3. Test on Physical Device

```bash
# Build and run on physical device
npx expo run:ios --device  # For iOS
# or
npx expo run:android --device  # For Android
```

### 4. Verify Token Registration

After logging in, check that the push token was registered:

1. Open Supabase Dashboard
2. Go to Table Editor → `push_tokens`
3. You should see an entry with your user_id and push_token

## Sending Push Notifications

### Method 1: Using Supabase Edge Function (Recommended)

From your backend code or Supabase functions:

```javascript
const { data, error } = await supabase.functions.invoke('send-push-notification', {
  body: {
    userIds: ['user-uuid-1', 'user-uuid-2'],
    title: 'New Training Content!',
    body: 'Check out the latest technique breakdown',
    data: {
      type: 'new_content',
      screen: 'home',
      contentId: '123'
    },
    sound: 'default',
    priority: 'high'
  }
})
```

### Method 2: Using Expo Push Tool (Testing)

For testing, use the Expo Push Notification Tool:

1. Go to https://expo.dev/notifications
2. Get a push token from your app logs (look for "Push token registered")
3. Enter the token and compose your message
4. Send the test notification

### Method 3: Direct API Call

You can also call the Expo Push API directly:

```javascript
const sendPushNotification = async (expoPushToken, title, body, data) => {
  const message = {
    to: expoPushToken,
    sound: 'default',
    title: title,
    body: body,
    data: data,
  }

  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  })
}
```

## Notification Types & Navigation

The app handles different notification types and navigates to appropriate screens:

### Local Training Reminder
```javascript
{
  type: 'training_reminder',
  screen: 'diary'  // Opens Mat Diary screen
}
```

### Custom Remote Notifications
```javascript
{
  type: 'new_content',
  screen: 'home',
  customData: { ... }
}
```

Add more types as needed in your implementation.

## Architecture

```
[User Device] → Registers Push Token → [Supabase push_tokens table]
                                                ↓
[Your Backend/Trigger] → Calls Edge Function → [Supabase Edge Function]
                                                ↓
                                        [Expo Push Service]
                                                ↓
                                        [User Device Receives Notification]
```

## Notification Flow

1. **On App Launch/Login**:
   - Request notification permissions
   - Get Expo push token
   - Register token with Supabase
   - Schedule local 8pm reminder

2. **On Logout**:
   - Unregister push token from Supabase
   - Token is marked for deletion

3. **Receiving Remote Notifications**:
   - User taps notification
   - App opens and navigates to specified screen (via `data.screen`)
   - Custom data available for additional handling

## Troubleshooting

### "Must use physical device for push notifications"
- Push notifications don't work on iOS simulator
- Use a physical iPhone or Android device

### Token not registering
- Check notification permissions are granted
- Check Supabase connection
- Look for errors in console logs
- Verify `push_tokens` table exists

### Notifications not received
- Check token is in `push_tokens` table
- Verify Edge Function is deployed
- Test with Expo Push Tool first
- Check device notification settings

### "projectId" error
- Verify `projectId` in `app.config.js` matches your Expo project
- The projectId is already configured: `c32d9365-99c3-4c48-ae4b-8fefdb600af0`

## Testing Checklist

- [ ] Migration applied to Supabase
- [ ] Edge Function deployed
- [ ] App built and running on physical device
- [ ] User logged in
- [ ] Push token appears in `push_tokens` table
- [ ] Test notification sent via Expo Push Tool
- [ ] Notification received on device
- [ ] Tapping notification navigates to correct screen
- [ ] Local 8pm reminder works

## Production Considerations

1. **APNs & FCM Setup**: For production, configure Apple Push Notification service (APNs) and Firebase Cloud Messaging (FCM) credentials in your Expo account

2. **Rate Limits**: Expo has rate limits. For high-volume apps, consider FCM directly

3. **Token Refresh**: Tokens can expire. The app re-registers on each login

4. **Error Handling**: Monitor Expo push receipts for delivery failures

5. **User Preferences**: Consider adding UI to let users opt-out of certain notification types

## Environment Variables

Make sure these are set in your Supabase Edge Functions:

- `SUPABASE_URL` - Your Supabase URL (auto-set)
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key (auto-set)

## Code Structure

- `components/NotificationService.js` - All notification logic
- `App.js` - Token registration and notification handling
- `components/ChatHomeScreen.js` - Navigation from notifications
- `migrations/20240113000000_create_push_tokens.sql` - Database schema
- `supabase/functions/send-push-notification/index.ts` - Edge Function

## Support

For issues with:
- **Expo Push Notifications**: https://docs.expo.dev/push-notifications/overview/
- **Supabase Edge Functions**: https://supabase.com/docs/guides/functions
- **Push Token Issues**: Check Expo documentation and device settings

## Next Steps

1. Apply the migration
2. Deploy the Edge Function
3. Test on physical device
4. Implement your custom notification triggers
5. Add notification preferences UI (optional)

## Production Deployment

### APNs Environment

The app automatically uses the correct APNs environment based on build profile:
- `eas build --profile development` → uses development APNs
- `eas build --profile production` → uses production APNs

This is configured in `app.config.js`:
```javascript
const isProduction = process.env.EAS_BUILD_PROFILE === 'production';
// ...
'aps-environment': isProduction ? 'production' : 'development',
```

### Configure APNs Credentials

Before your first production build, upload your APNs key to Expo:

```bash
eas credentials
```

1. Select **iOS** → **production**
2. Select **Push Notifications: Manage your Apple Push Notifications Key**
3. Upload your `.p8` APNs key file
4. Enter your **Key ID** (from the filename, e.g., `V7C883H7MP`)
5. Enter your **Team ID** (from Apple Developer → Membership)

### Build for Production

```bash
eas build --platform ios --profile production
```

### Testing Production Notifications

1. Install the production build via TestFlight
2. Login to the app
3. Verify push token appears in Supabase `push_tokens` table
4. Test via Expo Push Tool (https://expo.dev/notifications) or Supabase Edge Function

### Important Notes

- **Tokens are environment-specific**: Development and production use different APNs servers, so tokens are not interchangeable
- **Token refresh**: Users upgrading from dev to production builds will automatically get new tokens
- **TestFlight**: Use `aps-environment: development` for TestFlight internal testing, `production` for App Store release
