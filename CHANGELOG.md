# Changelog

## v1.0.1 (2026-06-15)

- No changes recorded

## v1.0.0 (2026-06-15)

- No changes recorded

## v0.3.2 (2026-06-15)

- No changes recorded

## v0.3.1 (2026-06-15)

### Added
- initial project — Docevo Expo SDK 54 + devo CLI + backend schema

### Other
- ok +

All notable changes to Docevo will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [0.2.0] - 2026-06-12

### Changed (platform)
- Converted project from Expo SDK 56 to **Expo SDK 54** (react-native 0.81.5, react 19.1.0, typescript 5.9) — matches the proven POC stack; verified with clean type check and successful Android bundle export

### Added
- Stitch MCP integration — final Docevo branding pulled from Stitch project (designs/stitch/)
- Top AppBar component with Docevo wordmark and notification bell
- Real Create bottom sheet (replaces Alert placeholder)
- Document Editor screen (D-03): section cards, sticky chip navigation, table editor with computed GST totals, auto-save
- Preview & Export screen (D-04): WebView render + PDF export via expo-print + share
- Generic block renderer service — one HTML renderer for all 6 block types, themed, WYSIWYG for preview and PDF
- Photography industry pack as pure data (quotation, invoice, receipt templates)
- Format utilities (Indian rupee formatting, dates, relative time)

### Changed
- Design tokens updated to final Docevo branding (primary #003FD7, bg #F8F9FB, border #E2E8F0, status-final #22C55E)
- App renamed DocCraft → Docevo (app.json, CLAUDE.md)
- Dashboard and Documents screens refined to match Stitch final designs (card-per-row lists, quick-action pills, progress ring)

## [0.1.0] - 2026-06-12

### Added
- Initial Expo SDK 56 project scaffold
- Project structure and architecture setup
- CLAUDE.md with coding standards and project conventions
- Design system tokens (App UI + Document themes)
- Git repository initialized with conventional commits
- Claude Code hooks for type-checking on file changes
- Version tracking system (VERSION + CHANGELOG.md)
