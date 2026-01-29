-- Create push_tokens table for storing Expo push notification tokens
CREATE TABLE IF NOT EXISTS push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  push_token TEXT NOT NULL UNIQUE,
  device_type TEXT CHECK (device_type IN ('ios', 'android', 'web')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  last_used_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id ON push_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_push_tokens_token ON push_tokens(push_token);
CREATE INDEX IF NOT EXISTS idx_push_tokens_updated_at ON push_tokens(updated_at);

-- Create RPC function to send push notifications
CREATE OR REPLACE FUNCTION send_push_notification(
  target_user_ids UUID[],
  notification_title TEXT,
  notification_body TEXT,
  notification_data JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (
  success BOOLEAN,
  tokens_sent INTEGER,
  message TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  token_count INTEGER;
BEGIN
  -- This function will be called from your backend
  -- The actual sending is done via Supabase Edge Function or external API
  -- This just validates and returns the tokens to send to
  
  SELECT COUNT(*) INTO token_count
  FROM push_tokens
  WHERE user_id = ANY(target_user_ids)
    AND updated_at > NOW() - INTERVAL '90 days'; -- Only active tokens
  
  RETURN QUERY
  SELECT 
    true as success,
    token_count as tokens_sent,
    'Tokens retrieved successfully. Use Supabase Edge Function to send.'::TEXT as message;
END;
$$;

-- Create RPC function to get push tokens for users
CREATE OR REPLACE FUNCTION get_user_push_tokens(
  target_user_ids UUID[]
)
RETURNS TABLE (
  push_token TEXT,
  device_type TEXT,
  user_id UUID
) 
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT push_token, device_type, user_id
  FROM push_tokens
  WHERE user_id = ANY(target_user_ids)
    AND updated_at > NOW() - INTERVAL '90 days' -- Only recent/active tokens
  ORDER BY updated_at DESC;
$$;

-- Enable Row Level Security
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only insert/update their own tokens
CREATE POLICY "Users can manage their own push tokens"
  ON push_tokens
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Allow service role to read all tokens (for sending notifications)
CREATE POLICY "Service role can read all tokens"
  ON push_tokens
  FOR SELECT
  USING (auth.role() = 'service_role');

-- Add comment to table
COMMENT ON TABLE push_tokens IS 'Stores Expo push notification tokens for user devices';
COMMENT ON COLUMN push_tokens.push_token IS 'Expo push token (format: ExponentPushToken[...])';
COMMENT ON COLUMN push_tokens.device_type IS 'Device platform: ios, android, or web';
COMMENT ON COLUMN push_tokens.last_used_at IS 'Last time this token was confirmed working';
