# User Story: Assign Todo to Project

**Story ID:** 02
**Epic:** EPIC-01
**Title:** As a user, I want to assign a todo to a project.
**Status:** IMPLEMENTED ✓

---

## Description
Assign an existing todo to a project so todos are organized.

## Implementation (Current)

Already works in current app:
- Todos created with optional `project_id`
- Filter by project shows correct todos
- Project shows todo count

### How It Works
1. User selects project in sidebar
2. Adds todo - it's linked to project
3. Can filter to see project todos

### Supabase Query
```typescript
// Get todos for a project
const todos = await supabase
  .from('todos')
  .select('*')
  .eq('project_id', projectId)
  .eq('user_id', userId)
```

## Acceptance Criteria

- [x] In todo add, project can be selected
- [x] Shows all existing projects
- [x] Selecting project updates todo
- [x] Project shows as badge on todo
- [x] Can filter list by project
- [x] Can remove from project

## Test

1. Create a project "Work"
2. Add todo "Finish report"
3. Click "Work" in sidebar
4. Only "Finish report" shows

## Story Points: 1