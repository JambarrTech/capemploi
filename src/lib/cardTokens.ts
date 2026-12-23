export const cardTokens = {
  color: {
    bg: '#FFFFFF',
    border: '#E7E8DE',
    borderHover: '#00A585',
    text: '#001D25',
    muted: '#607477',
    tint: '#FBF2D5',
    accent: '#FFB003',
    accentText: '#007A63',
  },
  radius: {
    card: 16,
    logo: 12,
    pill: 999,
  },
  space: {
    card: 24,
    cardMobile: 20,
    gap: 12,
  },
  motion: {
    hoverMs: 180,
    favMs: 180,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  touch: 44,
} as const;
