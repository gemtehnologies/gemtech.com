-- Supabase SQL Schema for Natas & U POP Int'l Ltd.
-- Run this script in your Supabase project's SQL Editor to create the required tables.

-- 1. Projects Table
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT,
  category TEXT,
  image TEXT,
  date TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Admins Table
CREATE TABLE admins (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'Content Editor',
  permissions JSONB DEFAULT '[]'::JSONB,
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert Default Admin
INSERT INTO admins (id, name, email, password, role, permissions, status) 
VALUES (
  'admin-1', 
  'Chinedu Ochonma', 
  'admin@gemtech.com.ng', 
  'Chinedu@081632', 
  'Super Admin', 
  '["projects", "content", "messages", "admins"]', 
  'Active'
) ON CONFLICT (email) DO NOTHING;

-- 3. Messages Table
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  source TEXT,
  project_type TEXT,
  subject TEXT,
  message TEXT,
  status TEXT DEFAULT 'New',
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  replies JSONB DEFAULT '[]'::JSONB,
  user_messages JSONB DEFAULT '[]'::JSONB
);

-- 4. Site Content Table (Key-Value Store)
CREATE TABLE site_content (
  section_name TEXT PRIMARY KEY,
  content JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Reset Tokens Table
CREATE TABLE reset_tokens (
  email TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  expires_at BIGINT NOT NULL
);

-- Set up Row Level Security (RLS)
-- By default, Supabase requires RLS on tables for client-side access. 
-- Since your app uses a Node.js backend (Express) with server-side API routes, 
-- the backend will bypass RLS by using the SUPABASE_SERVICE_ROLE_KEY.
-- However, we still recommend enabling RLS to secure the tables against unauthorized direct access.

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE reset_tokens ENABLE ROW LEVEL SECURITY;

-- If you want to read projects directly from the browser without hitting your backend API:
-- CREATE POLICY "Allow public read access to projects" ON projects FOR SELECT USING (true);
-- CREATE POLICY "Allow public read access to site_content" ON site_content FOR SELECT USING (true);

-- 6. Newsletter Subscribers Table
CREATE TABLE newsletter_subscribers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  source TEXT DEFAULT 'Website Footer',
  status TEXT DEFAULT 'Active',
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Newsletter Campaigns Table
CREATE TABLE newsletter_campaigns (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  content TEXT NOT NULL,
  attachments JSONB DEFAULT '[]'::JSONB,
  sentAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  recipientCount INTEGER DEFAULT 0,
  recipientEmails JSONB DEFAULT '[]'::JSONB
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_campaigns ENABLE ROW LEVEL SECURITY;
