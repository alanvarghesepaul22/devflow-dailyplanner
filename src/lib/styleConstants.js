// Centralized style constants for consistent UI across components
// Reduces inline style duplication and improves maintainability

export const CARD_HEADER = {
  fontSize: '0.95rem',
  marginBottom: '0.4rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem'
};

export const CARD_SUBHEADER = {
  fontSize: '1.1rem',
  marginBottom: '1.2rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem'
};

export const PAGE_TITLE = {
  fontSize: 'clamp(1.3rem, 4vw, 1.8rem)',
  fontWeight: '700'
};

export const PAGE_SUBTITLE = {
  color: 'var(--text-secondary)',
  fontSize: '0.85rem',
  marginTop: '0.2rem'
};

export const FORM_LABEL = {
  display: 'block',
  fontSize: '0.82rem',
  color: 'var(--text-secondary)',
  marginBottom: '0.4rem',
  fontWeight: '500'
};

export const FORM_INPUT_BASE = {
  fontSize: '0.85rem',
  width: '100%',
  resize: 'vertical'
};

export const CHECKBOX_LABEL = {
  fontSize: '0.8rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem'
};

export const STREAK_BADGE = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.6rem',
  padding: '0.5rem 0.9rem',
  borderRadius: 'var(--border-radius-md)',
  flexShrink: 0
};

export const STREAK_VALUE = {
  fontSize: '1rem',
  fontWeight: '700',
  fontFamily: 'var(--font-mono)'
};

export const EMPTY_STATE = {
  textAlign: 'center',
  color: 'var(--text-muted)',
  padding: '1rem 0',
  fontSize: '0.82rem'
};

export const BADGE_TEXT = {
  fontSize: '0.75rem',
  color: 'var(--accent-cyan)',
  fontFamily: 'var(--font-mono)',
  fontWeight: '600',
  flexShrink: 0
};

export const PROGRESS_BAR = {
  height: '4px',
  background: 'var(--bg-primary)',
  borderRadius: '2px',
  overflow: 'hidden'
};

export const PROGRESS_FILL = {
  height: '100%',
  borderRadius: '2px',
  transition: 'width 0.3s ease'
};

export const TEXT_MUTED = {
  color: 'var(--text-muted)',
  fontSize: '0.75rem'
};

export const TEXT_SECONDARY = {
  color: 'var(--text-secondary)',
  fontSize: '0.8rem'
};

export const FLEX_CENTER = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

export const FLEX_BETWEEN = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

export const SPACING_GAP_SMALL = {
  gap: '0.5rem'
};

export const SPACING_GAP_MEDIUM = {
  gap: '1rem'
};

export const SPACING_GAP_LARGE = {
  gap: '1.5rem'
};

export const HABIT_CARD_HEADER = {
  fontSize: '1rem',
  fontWeight: '600'
};

export const BUTTON_SMALL = {
  fontSize: '0.72rem',
  padding: '0.3rem 0.6rem'
};

export const BUTTON_SECONDARY_ICON = {
  borderRadius: '50%',
  width: '48px',
  height: '48px',
  padding: 0
};
