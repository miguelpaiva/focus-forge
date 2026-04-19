# Epic: Time Tracking

**Epic ID:** EPIC-03
**Title:** Time Tracking
**Priority:** P1 (Should Have)
**Description:** Track time spent on todos manually and via Pomodoro sessions.

---

## User Stories

### Story 10: Manual Time Tracking
**Story ID:** 10
**Title:** As a user, I want to manually track time on tasks.

**Acceptance Criteria:**
- [ ] Start/stop timer per todo
- [ ] Manual time entry (hours:minutes)
- [ ] Edit time entries
- [ ] View time history per todo
- [ ] Can add notes to time entry

**Technical Notes:**
- New timeLog IndexedDB store
- useTimeTracking hook
- Manual timer UI component

---

### Story 11: Time Reports
**Story ID:** 11
**Title:** As a user, I want to view time reports.

**Acceptance Criteria:**
- [ ] Daily time summary view
- [ ] Weekly time summary with chart
- [ ] Per-project time breakdown
- [ ] Per-todo time totals
- [ ] Export to CSV

**Technical Notes:**
- Aggregation service
- CSV export utility
- Chart component usage

---

### Story 12: Estimated vs Actual Time
**Story ID:** 12
**Title:** As a user, I want to compare estimated vs actual time.

**Acceptance Criteria:**
- [ ] Set time estimate on todo (in Pomodoros or minutes)
- [ ] Show estimate vs actual progress
- [ ] Visual indicator when over estimate
- [ ] Summary in reports

**Technical Notes:**
- Add estimatedTime field
- Progress calculation
- UI: Progress bar component

---

**Estimated Total:** 5 points
**Dependencies:** Epic 01 (Todos), Epic 02 (Pomodoro)