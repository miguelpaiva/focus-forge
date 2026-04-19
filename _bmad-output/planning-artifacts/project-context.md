# Project Context

## FocusForge - Updated 2026-04-18

---

## Project Status

**Completed:**
- ✓ Project migrated to Vite (port 3008)
- ✓ Package renamed to "focus-forge"  
- ✓ Noto Serif font
- ✓ Supabase backend connected
- ✓ Auth system (sign up / sign in)
- ✓ Users, Projects, Todos tables
- ✓ Foreign keys relationships

**Current:**
- App running with auth
- Projects & Todos CRUD linked to user

---

## What We Decided

1. **Name:** FocusForge
2. **Backend:** Supabase (PostgreSQL)
3. **Auth:** Supabase Auth (sign up/in/out)
4. **Font:** Noto Serif
5. **Data Model:**
   - 1 User → N Projects
   - 1 User → N Todos  
   - 1 Project → N Todos

---

## Active Epics (v2.0)

### Updated Story Numbers

| Epic | Title | Status | Stories |
|------|-------|--------|---------|
| EPIC-01 | Todo Enhancement | In Progress | 01-05 |
| EPIC-02 | Pomodoro Enhancement | Pending | 06-09 |
| EPIC-03 | Time Tracking | Pending | 10-12 |
| EPIC-04 | Gamification | Pending | 13-15 |
| EPIC-05 | Productivity Features | Pending | 16-18 |
| EPIC-06 | Platform & Technical | Pending | 19-22 |

### Current Sprint

**Story 01:** Create Project (in progress - UI done, testing)

---

## Quick Start

```bash
pnpm dev    # Start on localhost:3008
pnpm build  # Production build
```

---

## Supabase

- **URL:** https://rqfdjcipmkxjjmqhremv.supabase.co
- **Tables:** users, projects, todos
- **Auth:** Supabase built-in

---

*BMAD Method - FocusForge*
*Updated: 2026-04-18*