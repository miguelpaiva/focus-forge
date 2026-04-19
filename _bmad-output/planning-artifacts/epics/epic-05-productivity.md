# Epic: Productivity Features

**Epic ID:** EPIC-05
**Title:** Productivity Features
**Priority:** P1 (Should Have)
**Description:** Add keyboard shortcuts, undo/redo, and data export/import.

---

## User Stories

### Story 16: Keyboard Shortcuts
**Story ID:** 16
**Title:** As a power user, I want keyboard shortcuts for fast navigation.

**Keyboard Shortcuts:**
| Key | Action |
|-----|--------|
| n | New todo |
| Enter | Save todo |
| Esc | Cancel/edit |
| / | Focus search |
| 1-4 | Set priority |
| p | Toggle Pomodoro |
| j/k | Navigate down/up |
| x | Complete todo |
| d | Set due date |
| u | Undo |
| Ctrl+r | Redo |
| ? | Show all shortcuts |
| Cmd+n | New todo (Mac) |

**Acceptance Criteria:**
- [ ] All shortcuts functional
- [ ] Shortcut hints visible in UI
- [ ] Shortcuts can be customizeable (future)
- [ ] Disable shortcuts option

**Technical Notes:**
- useKeyboardShortcut hook
- Keyboard event listeners
- Shortcut reference panel

---

### Story 17: Undo/Redo
**Story ID:** 17
**Title:** As a user, I want to undo mistakes.

**Acceptance Criteria:**
- [ ] Undo last action (up to 20)
- [ ] Redo undone actions
- [ ] History panel showing actions
- [ ] Clear history option
- [ ] Persists across sessions

**Technical Notes:**
- Action history stack
- Redo stack
- Action types: CRUD operations
- localStorage persistence

---

### Story 18: Data Export/Import
**Story ID:** 18
**Title:** As a user, I want to backup and restore my data.

**Acceptance Criteria:**
- [ ] Export all data as JSON
- [ ] Export todos as CSV
- [ ] Import from JSON backup
- [ ] Merge vs replace import options
- [ ] Import preview
- [ ] Import error handling

**Technical Notes:**
- ExportService with format options
- Import validation
- UI: Settings export/import panel

---

**Estimated Total:** 5 points
**Dependencies:** Epic 01