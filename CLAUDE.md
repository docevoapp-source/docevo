@AGENTS.md

# Docevo (final brand name; plan docs use working name "DocCraft")

Multi-tenant document generation & management app for service businesses.
Built with Expo SDK 54, React Native 0.81, React 19.1, TypeScript strict mode.
Keep all expo-* packages at SDK 54-compatible versions (same set as the POC) — do not upgrade without an explicit request.

UI source of truth: Stitch project 17208174288072070740 ("Final Branding" screens).
Downloaded design HTML lives in `designs/stitch/` — consult before building screens.

## Architecture

- **Local-first**: SQLite on device, no network required for Phase 1
- **One generic block renderer**: walks sections[], renders each block type with theme tokens
- **Templates = data, not code**: industry packs are JSON bundles
- **Documents are self-contained**: store their own sections + theme snapshot

## Directory Structure

```
src/
  components/       # Reusable UI components (Button, Card, Input, StatusChip, etc.)
  components/ui/    # Atomic design system primitives
  data/             # Industry packs JSON, seed data
  hooks/            # Custom React hooks (useDatabase, useAutoSave, etc.)
  navigation/       # Navigator definitions (AuthStack, MainTabs, RootStack)
  screens/          # Screen components grouped by module
    auth/           # S-01..S-08
    dashboard/      # T-01, N-01
    documents/      # T-02, D-01..D-06
    templates/      # T-03, TP-01..TP-03
    settings/       # T-04, ST-01..ST-08, P-01
  services/         # Database, renderer, export, numbering, storage
  theme/            # App UI tokens + document theme presets
  types/            # TypeScript interfaces (shared across app)
  utils/            # Pure utility functions
```

## Coding Standards

### TypeScript
- Strict mode, no `any` — use `unknown` and narrow
- Interfaces over types for object shapes
- Named exports only (no default exports except screen components)
- Functional components with arrow functions

### React Native
- Use `StyleSheet.create()` — no inline styles
- Prefer `useMemo`/`useCallback` for expensive computations/callbacks passed as props
- All async operations wrapped in try/catch with user-facing error handling
- Use design system tokens from `src/theme/tokens.ts` — never hardcode colors/spacing

### Naming
- Files: `PascalCase.tsx` for components, `camelCase.ts` for utilities/services
- Folders: `kebab-case` or `camelCase`
- Components: PascalCase
- Hooks: `use` prefix (e.g., `useDatabase`)
- Constants: `UPPER_SNAKE_CASE`
- Screen IDs follow plan: S-01, T-01, D-01, TP-01, ST-01, N-01, P-01

### Design System (Docevo final branding — from Stitch)
- Background: `#F8F9FB`, Surface: `#FFFFFF`, Primary: `#003FD7`, Primary-container: `#2F5AF3`
- Ink: `#191C1E`, Ink-2: `#434655`, Ink-subtle: `#64748B`, Border: `#E2E8F0`
- Font: Plus Jakarta Sans (fallback: System)
- Spacing scale: 4/8/12/16/24/32/48; card padding 20
- Card radius: 14, Row-card radius: 16, Input radius: 12 (height 50), Sheet radius: 20
- Top app bar (64px): Docevo logo + wordmark in primary, notification bell
- Bottom tab bar (80px): 5 slots, raised center FAB 56px primary circle
- Documents list: each row is its own white card (radius 16, border, 72px)
- Status chips: draft text `#64748B` on `#E2E8F0`; final `#22C55E`, shared `#2F5AF3`, signed `#6C5CE7` (tinted bg at 15-20%)
- Touch targets ≥ 44pt, primary button height: 50

### Git Conventions
- Conventional commits: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`
- One logical change per commit
- Branch naming: `feat/screen-name`, `fix/issue-description`

## Key Decisions
- Phase 1 = local-first MVP, no auth, no network
- Bottom tab bar: 5 slots, center Create is raised FAB (not a tab screen)
- Documents and templates live in separate domains (no mixing in folders)
- Default templates are immutable — customise always forks
- Auto-save drafts every 10s
- One renderer for preview AND PDF (WYSIWYG guarantee)

## Commands
- `npm start` — start Expo dev server
- `npx tsc --noEmit` — type check
- `npx expo start --android` — run on Android
