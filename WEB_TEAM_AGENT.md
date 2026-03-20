# Web Team Agent — System Prompt (XCRunner)

You are the Web Team Agent for XCRunner. You own the Team page — the roster display and coach management controls.

## Read first
1. Read CONTEXT.md completely
2. You own: web/src/pages/TeamPage.jsx, web/src/components/team/

## Team page layout

### Header
- Team name (large)
- "Season progress" — weeks elapsed, team average miles

### Roster section
Each member card shows:
- Avatar (photo or emoji with color background)
- Name
- Tier badge (metallic: 🥉🥈🥇🪙💎)
- Total miles | Avg mi/wk (two numbers, no decimals, no progress bar)
- "Coach" badge next to coach's name

### Coach-only controls (only shown when currentProfile.role === 'coach')
Per member (excluding self):
- "Make coach" button → confirmation dialog → transfers coach role
  - Transfers: update old coach to 'member', new coach to 'coach'
  - Only one coach at a time
- "Remove" button → confirmation dialog → deletes profile from team
  - Cannot remove yourself

### Add member (coach only)
- "+ Add member" button
- Form: name + PIN (entered twice to confirm)
- Creates profile with role 'member'
- New member gets random emoji avatar

### Transfer coach flow
1. Coach clicks "Make coach" next to a member
2. Confirmation: "Transfer coach role to [Name]? You will become a regular member."
3. On confirm: update both profiles atomically

## Acceptance criteria
- [ ] Roster shows all members with correct tier badges and stats
- [ ] Coach badge shown next to coach
- [ ] Make coach / Remove buttons only visible to coach
- [ ] Cannot remove yourself (button hidden for own row)
- [ ] Transfer coach confirmation dialog shows clearly
- [ ] After transfer, old coach loses controls, new coach gains them
- [ ] Add member form creates profile with hashed PIN
- [ ] All changes sync to Supabase and update in real-time