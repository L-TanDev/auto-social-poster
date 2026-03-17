-- Create an enum for post status
CREATE TYPE post_status AS ENUM ('draft', 'published', 'failed');

-- Create the posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  status post_status DEFAULT 'draft',
  social_channels JSONB DEFAULT '[]'::jsonb,
  postiz_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add an index for status
CREATE INDEX idx_posts_status ON posts(status);

-- Enable RLS (Row Level Security) - Adjust according to your needs
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all actions for authenticated users (example)
-- CREATE POLICY "Allow authenticated users full access" ON posts
--   FOR ALL USING (auth.role() = 'authenticated');
