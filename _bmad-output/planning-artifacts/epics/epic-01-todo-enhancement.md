# Epic: Todo Enhancement

**Epic ID:** EPIC-01
**Title:** Enhance Todo Management
**Priority:** P0 (Must Have)
**Description:** Add organization features (projects, priorities, tags, due dates) to todos while maintaining simplicity.

---

## User Stories

### Story 1: Project Management
**Story ID:** 01
**Title:** As a user, I want to organize todos into projects so I can categorize my work.

**Acceptance Criteria:**
- [ ] Can create a new project with name and color
- [ ] Can edit project name and color
- [ ] Can delete a project (todos become unassigned)
- [ ] Can assign todo to a project
- [ ] Can filter todos by project
- [ ] Project list shows in sidebar
- [ ] Project count badge shows in sidebar

**Technical Notes:**
- New `ProjectModel` in models/
- `useProjects()` hook
- IndexedDB store: projects
- UI: New `ProjectSidebar` component

---

### Story 2: Priority Levels
**Story ID:** 02
**Title:** As a user, I want to set priority levels on todos so I know what to focus on.

**Acceptance Criteria:**
- [ ] Can set P1 (Critical), P2 (High), P3 (Medium), P4 (Low)
- [ ] Priority shows as colored badge/icon
- [ ] Can filter by priority
- [ ] Can sort by priority
- [ ] Default priority: P3 (Medium)

**Technical Notes:**
- Add priority field to Todo type
- Sort logic in TodoService
- UI: Priority selector component

---

### Story 3: Tags
**Story ID:** 03
**Title:** As a user, I want to tag todos with labels so I can flexible organization.

**Acceptance Criteria:**
- [ ] Can create custom tags with name and color
- [ ] Can assign multiple tags to a todo
- [ ] Can filter by tag
- [ ] Can remove tags from todo
- [ ] Tag autocomplete in todo form

**Technical Notes:**
- Many-to-many relationship (todo ↔ tags)
- IndexedDB store: tags
- UI: TagInput component

---

### Story 4: Due Dates
**Story ID:** 04
**Title:** As a user, I want to set due dates on todos so I know deadlines.

**Acceptance Criteria:**
- [ ] Can set due date with date picker
- [ ] Can set due time (optional)
- [ ] Can see overdue indicator (red)
- [ ] Can see "Due Today" indicator (yellow)
- [ ] Can see "Due Soon" indicator (upcoming)
- [ ] Can sort by due date
- [ ] Can filter by date range

**Technical Notes:**
- Add dueDate field to Todo type
- Date comparison utilities
- UI: DatePicker component

---

### Story 5: Favorites
**Story ID:** 05
**Title:** As a user, I want to mark todos as favorites for quick access.

**Acceptance Criteria:**
- [ ] Can toggle favorite on any todo
- [ ] Can filter to show favorites only
- [ ] Favorites appear at top of list
- [ ] Favorite star icon visible

**Technical Notes:**
- Add isFavorite field to Todo type
- Filter logic in useTodos hook

---

**Estimated Total:** 8 points
**Dependencies:** Epic 01, Epic 04 (Settings)