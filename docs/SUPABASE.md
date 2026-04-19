# FocusForge - Supabase Setup Guide

## Project Overview

- **Name:** FocusForge
- **Type:** Todo List & Productivity App
- **Backend:** Supabase (PostgreSQL)
- **URL:** https://rqfdjcipmkxjjmqhremv.supabase.co

---

## Database Schema

### Create Tables (SQL)

Run these in **Supabase → SQL Editor**:

```sql
-- ============================================
-- PROJECTS TABLE
-- ============================================
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own projects" ON projects
  FOR ALL USING (auth.uid()::TEXT = user_id);

CREATE INDEX idx_projects_user_id ON projects(user_id);


-- ============================================
-- TODOS TABLE
-- ============================================
CREATE TABLE todos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  priority INTEGER DEFAULT 3,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own todos" ON todos
  FOR ALL USING (auth.uid()::TEXT = user_id);

CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_project_id ON todos(project_id);


-- ============================================
-- USERS TABLE (links to Supabase Auth)
-- ============================================
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own profile" ON users
  FOR ALL USING (auth.uid()::TEXT = id);
```

---

## Environment Variables

```env
VITE_SUPABASE_URL=https://rqfdjcipmkxjjmqhremv.supabase.co
VITE_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxZmRqY2lwbWt4amptcWhyZW12Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1MzU0MDksImV4cCI6MjA5MjExMTQwOX0.k_DXkjgt1kVeRMGr0teC0PrtrxFiXHZPFNPbRLftPAo
```

---

## Supabase Client (src/lib/supabase.ts)

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
```

---

## API Reference

### Users

```typescript
// Get current user
const { data: { user } } = await supabase.auth.getUser()

// Create user profile after signup
await supabase
  .from('users')
  .insert({ id: user.id, email: user.email, username: 'MyName' })

// Get user profile
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)
  .single()
```

### Projects

```typescript
// Get all projects for a user
const projects = await supabase
  .from('projects')
  .select('*')
  .eq('user_id', userId)

// Create project
const { data } = await supabase
  .from('projects')
  .insert({ name: 'My Project', color: '#EF4444', user_id: userId })
  .select()

// Update project
await supabase
  .from('projects')
  .update({ name: 'New Name' })
  .eq('id', projectId)

// Delete project
await supabase
  .from('projects')
  .delete()
  .eq('id', projectId)
```

### Todos

```typescript
// Get all todos
const todos = await supabase
  .from('todos')
  .select('*')
  .eq('user_id', userId)

// Create todo
await supabase
  .from('todos')
  .insert({ title: 'Buy groceries', project_id: projectId, user_id: userId })

// Toggle complete
await supabase
  .from('todos')
  .update({ completed: true })
  .eq('id', todoId)

// Delete todo
await supabase
  .from('todos')
  .delete()
  .eq('id', todoId)
```

---

## Auth Integration

### Sign Up

```typescript
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123'
})

if (data.user) {
  // Create user profile
  await supabase.from('users').insert({
    id: data.user.id,
    email: data.user.email,
    username: 'MyName'
  })
}
```

### Sign In

```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
})
```

### Sign Out

```typescript
await supabase.auth.signOut()
```

### Get Current User

```typescript
const { data: { user } } = await supabase.auth.getUser()

if (user) {
  console.log('Logged in as:', user.email)
}
```

---

## Data Model Relationships

```
users (Supabase Auth)
  │
  └── our users table (links via id = auth.users.id)
        │
        ├── projects (user_id → users.id)
        │     │
        │     └── todos (project_id → projects.id, user_id → users.id)
        │           │
        │           └── pomodoro_sessions (optional)
        │
        └── todos (isolated - no project_id)
```

---

## Additional SQL Commands

Run in **Supabase → SQL Editor** to update or reset:

```sql
-- ============================================
-- ADD FOREIGN KEYS (if not working)
-- ============================================

-- Link projects to users
ALTER TABLE projects 
ADD CONSTRAINT projects_user_fk 
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Link todos to users
ALTER TABLE todos 
ADD CONSTRAINT todos_user_fk 
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Link todos to projects (optional - allows null)
ALTER TABLE todos 
ADD CONSTRAINT todos_project_fk 
FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;


-- ============================================
-- RESET DATABASE (CAREFUL!)
-- ============================================

-- Delete all data from tables
DELETE FROM todos;
DELETE FROM projects;
-- (Don't delete users - that's Supabase Auth)

-- Or drop and recreate tables
DROP TABLE IF EXISTS todos CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
-- Then run the CREATE TABLE commands again
```

---

## Quick Commands

| Action | Command |
|--------|---------|
| Start dev server | `pnpm dev` |
| Build | `pnpm build` |
| Open Supabase | https://supabase.com/dashboard |
| API Docs | https://supabase.com/docs |

---

*Created: 2026-04-18*
*Updated: 2026-04-18*
*App: FocusForge*