# Product Requirements Document (PRD)

## FocusForge - Enhanced Edition v2.0

---

## 1. Executive Summary

**Project Name:** Todo List React Enhanced
**Version:** 2.0
**Type:** Progressive Web Application (PWA)
**Core Value Proposition:** A modular, toggleable productivity app that scales from simple todo lists to advanced project management with integrated focus tools.
**Target Users:** Professionals, students, and power users seeking customizable task management.

---

## 2. User Personas

### Persona 1: Sarah (Basic User)

- **Age:** 28
- **Role:** Marketing coordinator
- **Needs:** Simple todo list without complexity
- **Pain Points:** Overwhelmed by feature-heavy apps
- **Goals:** Quick capture, easy completion, no friction

### Persona 2: Marcus (Power User)

- **Age:** 32
- **Role:** Software developer
- **Needs:** Keyboard shortcuts, time tracking, project organization
- **Pain Points:** Slow UIs, lack of keyboard navigation
- **Goals:** Speed, efficiency, automation

### Persona 3: Elena (Goal-Oriented)

- **Age:** 25
- **Role:** Startup founder
- **Needs:** Streaks, gamification, daily goals
- **Pain Points:** Lack of motivation, procrastination
- **Goals:** Consistency, measurable progress

---

## 3. Functional Requirements

### 3.1 Core Todo Management (EXISTING - Enhanced)

#### FR-T1: Todo CRUD

- Create todo with title (required), description (optional), due date (optional), priority (optional)
- Read todo with all metadata
- Update any todo field
- Delete todo (with confirmation)
- Mark as complete/incomplete

#### FR-T2: Todo Organization

- **Projects/Categories:**
  - Create, rename, delete projects
  - Assign todos to projects
  - Filter by project
  - Color-code projects
- **Tags:**
  - Create custom tags
  - Assign multiple tags per todo
  - Filter by tag
- **Priority:**
  - 4 levels: P1 (Critical), P2 (High), P3 (Medium), P4 (Low)
  - Visual indicators (color + icon)
  - Filter by priority

#### FR-T3: Todo Filtering & Search

- Filter by: status, project, tag, priority, due date
- Search by title/description
- Sort by: created, due date, priority, alphabetical

### 3.2 Pomodoro Timer (EXISTING - Enhanced)

#### FR-P1: Timer Functionality

- Work/break intervals with audio notification
- Auto-start next session option
- Pause/resume capability
- Skip break option
- Session counter

#### FR-P2: Custom Pomodoro (NEW)

- Configurable work duration (1-60 min)
- Configurable short break (1-30 min)
- Configurable long break (1-60 min)
- Long break interval (every N sessions)
- Preset profiles (Classic, Fast, Extended)

#### FR-P3: Timer Linking

- Link Pomodoro session to todo
- Track Pomodoros per todo
- Log time spent per todo

### 3.3 Time Tracking (NEW)

#### FR-TT1: Manual Time Log

- Start/stop timer per todo
- Manual time entry
- Edit time entries
- View time history per todo

#### FR-TT2: Time Reports

- Daily time summary
- Weekly time summary
- Project-based time totals
- Export to CSV

### 3.4 Due Dates & Reminders (NEW)

#### FR-D1: Due Dates

- Set due date with date picker
- Set due time (optional)
- Due date indicators: Overdue, Due Today, Upcoming
- Sort by due date

#### FR-D2: Reminders

- Browser notifications (with permission)
- Configurable reminder times (N minutes/hours/days before)
- Snooze option (5 min, 15 min, 1 hour)

### 3.5 Gamification (NEW - Toggleable)

#### FR-G1: Streaks

- Daily streak counter
- Longest streak record
- Streak recovery (grace period option)
- Streak Milestones: 7, 30, 100, 365 days

#### FR-G2: Achievements

- First todo completed
- 10/50/100 todos completed
- 7-day streak
- 30-day streak
- Perfect day (all todos done)
- Pomodoro master (100 sessions)

#### FR-G3: Stats Dashboard

- Tasks completed (today/week/all-time)
- Current streak
- Best streak
- Total Pomodoro sessions
- Focus time total

### 3.6 AI Assistance (NEW - Toggleable)

#### FR-A1: Smart Suggestions

- Suggest breaking large tasks
- Suggest similar completed tasks
- Due date recommendations
- Priority suggestions

#### FR-A2: Natural Language Input

- Parse "Buy groceries tomorrow at 5pm" → todo with due date + time
- "Meet John Friday 3pm" → todo with due date

### 3.7 Productivity Features

#### FR-K1: Keyboard Shortcuts

- n: New todo
- Enter: Save
- Esc: Cancel
- `/`: Search
- `1-4`: Set priority
- `p`: Toggle Pomodoro
- `j/k`: Navigate todos
- `x`: Complete todo
- `d`: Set due date
- `u`: Undo
- `Ctrl+r`: Redo

#### FR-U1: Undo/Redo

- Undo last action (up to 20 steps)
- Redo undone actions
- Action history panel

#### FR-E1: Data Export/Import

- Export all data as JSON
- Export todos as CSV
- Import from JSON backup
- Merge vs replace options

### 3.8 PWA Support (NEW)

#### FR-W1: Installability

- Web app manifest
- Service worker for offline
- Install prompt
- App icon (multiple sizes)

#### FR-W2: Offline Mode

- Full CRUD without internet
- Sync on reconnect
- Offline indicator
- Queue for sync

### 3.9 Collaboration (P2 - Future)

#### FR-C1: Project Sharing

- Share project via link
- View-only shared access
- Share permissions management

---

## 4. Non-Functional Requirements

### 4.1 Performance

- Initial load: < 2 seconds
- Todo save: < 100ms
- Search results: < 200ms

### 4.2 Accessibility

- WCAG 2.1 AA compliance
- Keyboard navigation for all features
- Screen reader support
- High contrast mode

### 4.3 Privacy

- All data stored locally (user-owned)
- No tracking without consent
- Export/delete user data

### 4.4 Modularity

- All features toggleable in settings
- Default: Basic mode (simple UI)
- Progressive disclosure

---

## 5. User Flows

### Flow 1: First-Time User

1. Land on app → See simple todo input
2. Add first todo → Prompted to create account (optional)
3. Complete todo → Shown completion animation
4. Encourage basic features only

### Flow 2: Power User

1. Land on app → See keyboard shortcut hints
2. Press `?` for shortcuts
3. Enable advanced features in settings
4. Maximize productivity

### Flow 3: Enable Gamification

1. Go to Settings
2. Toggle "Gamification" → On
3. First streak starts immediately
4. Achievements unlock over time

---

## 6. Data Model

### Todo Entity

```typescript
interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  // New fields v2.0
  projectId?: string;
  priority?: 'P1' | 'P2' | 'P3' | 'P4';
  tags?: string[];
  dueDate?: Date;
  timeSpent?: number; // minutes
  pomodoroCount?: number;
  estimatedPomodoros?: number;
}
```

### Project Entity (v2.0)

```typescript
interface Project {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}
```

### Settings Entity

```typescript
interface Settings {
  theme: 'light' | 'dark' | 'system';
  gamification: boolean;
  aiAssistance: boolean;
  keyboardShortcuts: boolean;
  pomodoroWork: number;
  pomodoroShortBreak: number;
  pomodoroLongBreak: number;
  notifications: boolean;
  // ... more toggleable options
}
```

---

## 7. Out of Scope (v2.0)

- Real-time collaboration (deferred to v2.1)
- Team workspaces (deferred to v2.1)
- Mobile native apps (deferred to v2.2)
- Cloud sync (deferred to v2.1)
- Calendar integration (deferred to v2.2)

---

## 8. Acceptance Criteria

### AC-Todo CRUD

- [ ] Can create todo with all fields
- [ ] Can edit any field
- [ ] Can delete with confirmation
- [ ] Complete toggle works immediately
- [ ] Changes persist after refresh

### AC-Projects

- [ ] Can create project with color
- [ ] Can assign todo to project
- [ ] Filter by project shows correct todos
- [ ] Can delete project (todos become unassigned)

### AC-Gamification

- [ ] Streak increments daily
- [ ] Achievements unlock correctly
- [ ] Can disable gamification in settings

### AC-PWA

- [ ] Install prompt appears
- [ ] Works offline
- [ ] Data syncs on reconnect

---

_Document created using BMAD Method - PM Agent_
_Date: 2026-04-18_
_Status: Draft for Review_
