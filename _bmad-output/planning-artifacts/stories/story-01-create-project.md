# User Story: Create Project

**Story ID:** 01
**Epic:** EPIC-01
**Title:** As a user, I want to create a project to organize my todos.
**Status:** IMPLEMENTED ✓

---

## Description
Create a new project with name and color to categorize todos.

## Implementation

### Files Created/Updated
- `src/models/ProjectModel.ts` - Supabase CRUD
- `src/App.tsx` - Project list + create form
- `src/contexts/AuthContext.tsx` - Auth state

### UI Components
- Project list in sidebar
- "+ New" button to create
- Name input + color picker
- Project count badges

### Supabase Table
```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Acceptance Criteria

- [x] A button/link to create new project exists in sidebar
- [x] Clicking "New Project" opens a modal/form
- [x] User can enter project name (required, min 1 char)
- [x] User can select color from predefined palette (8 colors)
- [x] Save button creates project and closes modal
- [x] Cancel button closes without saving
- [x] New project appears in sidebar immediately
- [x] Error shown if name is empty
- [x] Projects belong to logged-in user

## Test

1. Sign up / Sign in
2. Click "+ New" in Projects
3. Enter name, pick color
4. Click "Create"
5. Project appears in list

## Story Points: 2