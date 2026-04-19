# User Story: Set Priority

**Story ID:** 03
**Epic:** EPIC-01
**Title:** As a user, I want to set priority on todos.
**Status:** NOT STARTED

---

## Description
Set a priority level (P1-P4) on any todo to know what to focus on.

## Acceptance Criteria
- [ ] Priority dropdown in todo form
- [ ] Options: P1 (Critical), P2 (High), P3 (Medium), P4 (Low)
- [ ] Default: P3 (Medium)
- [ ] Priority shows as colored badge on todo item
- [ ] Can filter by priority
- [ ] Colors: P1=Red, P2=Orange, P3=Yellow, P4=Gray

## Implementation

### Supabase Update
```sql
ALTER TABLE todos ADD COLUMN priority INTEGER DEFAULT 3;
```

### UI Changes
- Add priority selector in todo form
- Show priority badge on todo items
- Filter by priority dropdown

## Story Points: 1