CREATE TABLE techniques (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  technique_name TEXT[] NOT NULL DEFAULT '{}',
  gif_url TEXT[] NOT NULL DEFAULT '{}',
  metadata JSONB[] DEFAULT '{}'::jsonb[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_techniques_user_id ON techniques(user_id);
CREATE INDEX idx_techniques_created_at ON techniques(created_at);
CREATE INDEX idx_techniques_question ON techniques(question);
