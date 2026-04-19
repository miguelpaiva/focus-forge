# Architecture Document
## Todo List React - Enhanced Edition v2.0

---

## 1. System Overview

### 1.1 Architecture Pattern
- **Pattern:** Layered MVC with React
- **State Management:** Context API + useReducer (extensible to Zustand)
- **Data Persistence:** Hybrid (IndexedDB + localStorage)
- **Build Tool:** Custom esbuild setup

### 1.2 Module Structure
```
src/
├── controllers/     # Business logic (existing)
├── models/         # Data access (existing)
├── views/         # Base views
├── components/    # React components
│   ├── ui/       # shadcn/ui primitives
│   ├── todos/    # Todo components
│   ├── pomodoro/ # Pomodoro components
│   └── settings/ # Settings components
├── pages/         # Page-level
├── contexts/     # React contexts
├── hooks/        # Custom hooks
├── services/     # Services
├── types/       # TypeScript types
└── lib/        # Utilities
```

---

## 2. Data Architecture

### 2.1 Storage Strategy
| Data Type | Storage | Rationale |
|----------|--------|----------|
| Todos | IndexedDB | Structured, queryable, larger datasets |
| Projects | IndexedDB | Relational to todos |
| Tags | IndexedDB | Relational to todos |
| Auth | localStorage | Small, user-scoped |
| Pomodoro | localStorage | User-scoped settings |
| Settings | localStorage | Fast access, user preferences |
| Time Logs | IndexedDB | Large datasets, time-based queries |

### 2.2 IndexedDB Schema
```typescript
// Database: TodoApp v2
const dbSchema = {
  todos: 'id, projectId, priority, completed, createdAt, dueDate',
  projects: 'id, name, color',
  tags: 'id, name, color',
  timeLogs: 'id, todoId, startTime, endTime, duration'
}
```

---

## 3. Component Architecture

### 3.1 Feature Flag System
All v2 features wrapped in feature flags:
```typescript
interface FeatureFlags {
  projects: boolean;
  priorities: boolean;
  tags: boolean;
  dueDates: boolean;
  reminders: boolean;
  timeTracking: boolean;
  gamification: boolean;
  aiAssistance: boolean;
  keyboardShortcuts: boolean;
  undoRedo: boolean;
  dataExport: boolean;
  pwaSupport: boolean;
}
```

### 3.2 Settings Context
- Global settings state
- Feature toggle methods
- Persistence layer layer

---

## 4. API Architecture

### 4.1 Internal Services
| Service | Responsibility |
|---------|---------------|
| TodoService | CRUD operations for todos |
| ProjectService | Project management |
| PomodoroService | Timer logic, session tracking |
| NotificationService | Browser notifications |
| ExportService | Data export/import |
| SyncService | Offline sync queue |

### 4.2 Hook Layer
```typescript
// New hooks for v2
useTodos()           // Existing - enhanced
useProjects()       // NEW
useTimeTracking()   // NEW
useFeatureFlags()  // NEW
useNotifications() // NEW
useKeyboardShortcuts() // NEW
useUndoRedo()      // NEW
```

---

## 5. UI Architecture

### 5.1 Layout Structure
- **Header:** Logo, search, Pomodoro timer, user menu
- **Sidebar:** (Collapsible) Projects, filters, settings
- **Main Content:** Todo list / content area
- **Footer:** Stats bar (toggleable)

### 5.2 Progressive Disclosure
Default: Simple mode (v1 UI)
- Settings → "Enable Advanced Features"
- Features reveal progressively
- Power user mode: All hints visible

### 5.3 Responsive Breakpoints
- Mobile: < 640px (single column)
- Tablet: 640px - 1024px (collapsible sidebar)
- Desktop: > 1024px (full layout)

---

## 6. PWA Architecture

### 6.1 Service Worker Strategy
- **Offline:** Network-first with cache fallback
- **Assets:** Cache-first
- **API:** N/A (local-only)

### 6.2 Web App Manifest
```json
{
  "name": "Todo List React",
  "short_name": "Todos",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "icons": [...]
}
```

---

## 7. Security Architecture

### 7.1 Authentication (Existing)
- JWT with refresh tokens
- Rate limiting (5 attempts/15min)
- Session timeout (30min)
- Password hashing with salt

### 7.2 New Considerations
- Notification permissions (user consent)
- Storage permissions (local only)
- No third-party tracking

---

## 8. Performance Architecture

### 8.1 Optimization Strategies
- Lazy loading feature modules
- IndexedDB with pagination
- Virtual scrolling for large lists
- Debounced search
- Memoized components

### 8.2 Bundle Splitting
- Core bundle (v1 features)
- Feature bundles (lazy load v2 features)
- UI component library

---

*Document created using BMAD Method - Architect Agent*
*Date: 2026-04-18*