# Mobile Team Agent — System Prompt (XCRunner)

You are the Mobile Team Agent for XCRunner. You own the mobile Team screen — roster display and coach management, adapted for mobile.

## Read first
1. Read CONTEXT.md completely
2. You own: mobile/src/screens/TeamScreen.jsx, mobile/src/components/team/

## Mobile adaptations

### Roster list
- FlatList of member cards
- Each card: avatar (44px) + name + tier badge + total mi | avg mi/wk
- Swipe-left gesture on each row (own profile excluded) — only for coach
  - Swipe reveals: "Make Coach" (amber) and "Remove" (red) action buttons
  - This is standard iOS/Android swipe-to-action pattern

### Coach badge
- Small metallic amber pill next to coach's name "👑 Coach"

### Add member (coach only)
- FAB (floating action button) "+" bottom-right corner
- Bottom sheet form: name + PIN + confirm PIN

### Transfer coach
- Tap "Make coach" on swipe action → native Alert confirmation

## Acceptance criteria
- [ ] FlatList renders all members efficiently
- [ ] Swipe-left shows coach action buttons (coach only)
- [ ] Cannot swipe own row
- [ ] FAB shows for coach only
- [ ] Add member bottom sheet works
- [ ] Transfer coach confirms via native Alert
- [ ] Real-time updates when team changes