CREATE TABLE training_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  type TEXT DEFAULT 'Gi',
  intensity INTEGER DEFAULT 3,
  score INTEGER DEFAULT 0,
  duration DECIMAL(10, 2) DEFAULT 0,
  summary TEXT DEFAULT '',
  feedback TEXT DEFAULT '',
  recommendations JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_training_logs_user_id ON training_logs(user_id);
CREATE INDEX idx_training_logs_date ON training_logs(date);

-- Enable Row Level Security (RLS)
ALTER TABLE training_logs ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own training logs
CREATE POLICY "Users can view own training logs"
  ON training_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Create policy: Users can insert their own training logs
CREATE POLICY "Users can insert own training logs"
  ON training_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can update their own training logs
CREATE POLICY "Users can update own training logs"
  ON training_logs FOR UPDATE
  USING (auth.uid() = user_id);

-- Create policy: Users can delete their own training logs
CREATE POLICY "Users can delete own training logs"
  ON training_logs FOR DELETE
  USING (auth.uid() = user_id);