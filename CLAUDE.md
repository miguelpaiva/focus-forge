# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start Vite development server with hot reload
npm run build    # Production build (minified)
npm run preview  # Preview production build
```

**Important:** Stop any running dev server before starting a new one (`Ctrl+C` in terminal).

## Build System

Uses **Vite** with React plugin. Tailwind CSS is bundled automatically via Vite.
Output goes to `dist/`.

TypeScript path alias: `@/*` → `./src/*`

## Architecture

This app uses a hybrid **MVC pattern layered over React**.

### Directory Structure
- `controllers/` — Business logic classes (Auth, Todo, Pomodoro) extending `BaseController`
- `models/` — Data access classes extending `BaseModel`; `TodoModel` uses IndexedDB, `AuthModel`/`UserModel` use localStorage
- `views/` — Base React view classes (rarely used directly; most UI is in `components/` and `pages/`)
- `components/` — React UI components; `components/ui/` contains shadcn/ui primitives
- `components/settings/` — Settings panel and feature toggles
- `pages/` — Page-level components (`Home.tsx` is the only page)
- `contexts/` — `AuthContext.tsx` and `SettingsContext.tsx` global state providers
- `hooks/` — `useTodos()` (IndexedDB), `usePomodoro()`, `useAuth()`, `useSettings()`, `useFeatureFlag()`
- `services/` — Business logic services
- `types/` — TypeScript interfaces (todo.ts, auth.ts, pomodoro.ts, settings.ts, database.ts)

### Entry Flow
`index.html` → `src/main.tsx` → `src/App.tsx` → `HashRouter` with routes `/` and `/settings`

## State & Persistence

| Data Type | Storage | Access |
|----------|---------|---------|
| Auth | localStorage (`currentUser`) | `useAuth()` hook |
| Todos | IndexedDB (`TodoAppV2`) | `useTodos()` hook |
| Pomodoro | IndexedDB (`pomodoro_sessions`, `pomodoro_settings`) | `usePomodoro()` hook |
| Settings | localStorage (`app_settings`) | `useSettings()` hook |
| Projects | IndexedDB (`categories`) | `useProjects()` hook |

### Feature Toggle System
All v2 features are wrapped in feature flags via `SettingsContext`. Use `useFeatureFlag(featureName)` to check if enabled.

## Styling

Tailwind CSS with dark mode (`class` strategy) and CSS variables in HSL format. Theme tokens defined in `tailwind.config.js`. Component variants use `class-variance-authority`. Merge classes with `clsx` + `tailwind-merge` (the `cn()` utility).

## Internationalization

`i18next` + `react-i18next` are installed. Check `src/` for translation files/config.

## BMAD Method

This project uses **BMAD (Breakthrough Method of Agile AI Driven Development)** for planning.

### Directories
- `_bmad/` — BMAD framework (agents, workflows, skills)
- `_bmad-output/` — Planning artifacts

### Active Epics (v2.0)
1. **EPIC-01:** Todo Enhancement (Projects, Priority, Tags, Due Dates)
2. **EPIC-02:** Pomodoro Enhancement
3. **EPIC-03:** Time Tracking
4. **EPIC-04:** Gamification
5. **EPIC-05:** Productivity Features
6. **EPIC-06:** Platform & Technical

### Current Sprint (MVP)
Stories 01-05 (Organization features) + Settings Panel

---

*Last updated: 2026-04-18*