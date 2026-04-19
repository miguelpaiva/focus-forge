# Epic: Gamification

**Epic ID:** EPIC-04
**Title:** Gamification System
**Priority:** P2 (Nice to Have)
**Description:** Add motivational features like streaks and achievements (toggleable).

---

## User Stories

### Story 13: Streak Tracking
**Story ID:** 13
**Title:** As a user, I want to track my daily streak for motivation.

**Acceptance Criteria:**
- [ ] Current streak count displays
- [ ] Longest streak record maintained
- [ ] Streak increases with daily task completion
- [ ] Streak resets if day missed (with grace period option)
- [ ] Streak visible in header/stats
- [ ] Grace period setting (0-7 days)

**Technical Notes:**
- localStorage for streak data
- Date comparison utilities
- Grace period logic

---

### Story 14: Achievements
**Story ID:** 14
**Title:** As a user, I want to earn achievements for milestones.

**Achievements:**
- First Todo: Complete first todo
- Getting Started: Complete 10 todos
- Productive: Complete 50 todos
- Master: Complete 100 todos
- 7-Day Streak: 7 days in a row
- 30-Day Streak: 30 days in a row
- 100-Day Streak: 100 days in a row
- Pomodoro Rookie: Complete 10 sessions
- Pomodoro Master: Complete 100 sessions
- Early Bird: Complete todo before due date
- Perfect Day: Complete all todos

**Technical Notes:**
- Achievement definitions array
- localStorage for unlocked achievements
- UI: Achievement badges + toast notifications

---

### Story 15: Stats Dashboard
**Story ID:** 15
**Title:** As a user, I want to view my productivity stats.

**Acceptance Criteria:**
- [ ] Tasks completed today
- [ ] Tasks completed this week
- [ ] Tasks completed all-time
- [ ] Current streak display
- [ ] Best streak display
- [ ] Total focus time
- [ ] Total Pomodoro sessions

**Technical Notes:**
- Aggregation service for stats
- UI: Stats card components

---

**Estimated Total:** 5 points
**Dependencies:** Epic 01 (Todos), Epic 02 (Pomodoro)