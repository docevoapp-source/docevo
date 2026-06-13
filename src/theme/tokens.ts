// ──────────────────────────────────────────────
// DocCraft — App UI Design Tokens
// ──────────────────────────────────────────────
// App chrome tokens (not document theme presets).
// Use these for all app-level UI: backgrounds,
// buttons, inputs, navigation, status chips, etc.
// ──────────────────────────────────────────────

export const AppTokens = {
  // ── Colors (Docevo final branding — from Stitch) ──
  colors: {
    BG: '#F8F9FB',
    SURFACE: '#FFFFFF',
    SURFACE_2: '#EDEEF0',
    INK: '#191C1E',
    INK_2: '#434655',
    INK_3: '#64748B',
    BORDER: '#E2E8F0',
    PRIMARY: '#003FD7',
    PRIMARY_CONTAINER: '#2F5AF3',
    PRIMARY_SOFT: '#DDE1FF',
    SUCCESS: '#22C55E',
    WARNING: '#D97C0B',
    DANGER: '#BA1A1A',
    ACCENT_CUSTOM: '#6C5CE7',

    // Status chip colors
    STATUS_DRAFT: '#64748B',
    STATUS_DRAFT_BG: '#E2E8F0',
    STATUS_FINAL: '#22C55E',
    STATUS_SHARED: '#2F5AF3',
    STATUS_SIGNED: '#6C5CE7',
  },

  // ── Typography ────────────────────────────────
  typography: {
    FONT_FAMILY: 'PlusJakartaSans',
    FONT_FAMILY_FALLBACK: 'System',

    LARGE_TITLE: 28,
    TITLE: 22,
    BODY_STRONG: 17,
    BODY: 15,
    CAPTION: 13,
    MICRO: 11,
    KPI: 32,
  },

  // ── Spacing (4pt scale) ───────────────────────
  spacing: {
    XS: 4,
    SM: 8,
    MD: 12,
    BASE: 16,
    LG: 24,
    XL: 32,
    XXL: 48,
    SCREEN_GUTTER: 16,
  },

  // ── Radii ─────────────────────────────────────
  radii: {
    INPUT: 12,
    CARD: 14,
    ROW_CARD: 16,
    BUTTON: 12,
    SHEET: 20,
    PILL: 999,
  },

  // ── Sizes ─────────────────────────────────────
  sizes: {
    BUTTON_HEIGHT: 50,
    INPUT_HEIGHT: 50,
    TAB_ICON: 24,
    ICON_BOX: 40,
    LIST_ROW_MIN: 56,
    LIST_ROW_MAX: 72,
    ROW_CARD_HEIGHT: 72,
    CREATE_BUTTON: 56,
    TOUCH_TARGET: 44,
    APP_BAR_HEIGHT: 64,
    TAB_BAR_HEIGHT: 80,
    CARD_PADDING: 20,
  },

  // ── Shadows ───────────────────────────────────
  shadows: {
    CARD: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
      elevation: 2,
    },
    SHEET: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 8,
    },
  },
} as const;

// ── Convenience destructured exports ──────────
export const { colors, typography, spacing, radii, sizes, shadows } = AppTokens;
