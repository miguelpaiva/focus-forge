# User Story: Tags

**Story ID:** 05
**Epic:** EPIC-01
**Title:** As a user, I want to add tags to todos for flexible organization.

---

## Description
Add custom tags to todos for flexible categorization.

## Acceptance Criteria
- [ ] Can create custom tags with name and color
- [ ] Can add multiple tags to a todo
- [ ] Tag autocomplete when adding to todo
- [ ] Tags display as colored pills on todo
- [ ] Can filter by tag (multiple tags)
- [ ] Can remove tags from todo

## Technical Implementation
- **IndexedDB Store:** tags (id, name, color)
- **Type:** Todo gets tags field (string[])
- **UI:** TagInput component with autocomplete

## Story Points: 2