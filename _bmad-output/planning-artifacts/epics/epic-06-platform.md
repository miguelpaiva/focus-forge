# Epic: Platform & Technical

**Epic ID:** EPIC-06
**Title:** Platform & Technical Improvements
**Priority:** P1 (Should Have)
**Description:** PWA support, testing, and technical debt.

---

## User Stories

### Story 19: PWA Support
**Story ID:** 19
**Title:** As a user, I want to install the app and use it offline.

**Acceptance Criteria:**
- [ ] Web app manifest configured
- [ ] Service worker registered
- [ ] Install prompt appears
- [ ] Offline indicator in UI
- [ ] App works fully offline
- [ ] Data persists offline

**Technical Notes:**
- manifest.json in public/
- Service worker in public/sw.js
- Workbox or manual SW
- Cache strategies

---

### Story 20: Settings Panel
**Story ID:** 20
**Title:** As a user, I want to toggle features and customize my experience.

**Acceptance Criteria:**
- [ ] Feature toggle for each v2 feature
- [ ] Theme selection (light/dark/system)
- [ ] Notification preferences
- [ ] Pomodoro settings all in one place
- [ ] Gamification toggle
- [ ] Keyboard shortcuts toggle
- [ ] Export and import buttons

**Technical Notes:**
- Settings context
- Feature flag system
- localStorage persistence
- UI: Settings page with toggles

---

### Story 21: Testing Suite
**Story ID:** 21
**Title:** As a developer, I want tests to prevent regressions.

**Acceptance Criteria:**
- [ ] Unit tests for services
- [ ] Component tests for key UI
- [ ] Integration tests for hooks
- [ ] Test coverage > 70%
- [ ] CI/CD integration

**Technical Notes:**
- Vitest setup
- React Testing Library
- Mock IndexedDB for tests

---

### Story 22: Performance Optimization
**Story ID:** 22
**Title:** As a user, I want the app to remain fast with many todos.

**Acceptance Criteria:**
- [ ] Virtualized list for 100+ todos
- [ ] Lazy load feature modules
- [ ] Initial load < 2 seconds
- [ ] Smooth 60fps animations

**Technical Notes:**
- react-window for virtualization
- Route-based code splitting
- Performance monitoring

---

**Estimated Total:** 6 points
**Dependencies:** All epics