/**
 * Semantic design tokens for Wird.
 * Warm light parchment beige, botanical forest green, and rich earth brown.
 */

const colors = {
  light: {
    // Legacy aliases
    text: '#2C2119',
    tint: '#2F5D46',

    // Core surfaces (warm light beige parchment)
    background: '#F6F1E7',
    foreground: '#2C2119',

    // Cards / elevated surfaces (soft warm ivory)
    card: '#FBF8F2',
    cardForeground: '#2C2119',

    // Primary action color (deep botanical forest green)
    primary: '#2F5D46',
    primaryForeground: '#FAF7F0',

    // Secondary surfaces (warm sand beige)
    secondary: '#EAE1D0',
    secondaryForeground: '#4A3728',

    // Muted elements (soft linen beige & warm earth brown text)
    muted: '#EFE7D8',
    mutedForeground: '#735F4F',

    // Accent highlights (soft sage tint)
    accent: '#DCE8DF',
    accentForeground: '#224735',

    // Warm brown tokens (for Qur'an verse, Hadith citations, Reviving stage)
    brown: '#6E4B3A',
    brownLight: '#EFE3D6',
    brownBorder: '#D8C4B0',

    // Herbal sage tokens (for Practiced stage)
    sage: '#3E6E54',
    sageLight: '#E1ECE4',

    // Antique olive-gold tokens (for Mastered stage)
    oliveGold: '#8B6D3B',
    oliveGoldLight: '#F3EAD7',

    // Deep forest surface (for featured verse & dhikr banner)
    forestSurface: '#264B38',
    forestForeground: '#F6F1E7',
    forestMuted: '#C9DBD0',

    // Destructive actions
    destructive: '#A64238',
    destructiveForeground: '#FAF7F0',

    // Borders and input outlines
    border: '#DFD4C2',
    input: '#E7DEC9',
  },

  radius: 16,
};

export default colors;
