/**
 * Semantic design tokens for Wird.
 * Light mode: warm light parchment beige, botanical forest green, and rich earth brown.
 * Dark mode: deep nocturnal forest-espresso, muted sage green, and warm sand brown.
 */

const light = {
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

  // Warm brown tokens
  brown: '#6E4B3A',
  brownLight: '#EFE3D6',
  brownBorder: '#D8C4B0',

  // Herbal sage tokens
  sage: '#3E6E54',
  sageLight: '#E1ECE4',

  // Antique olive-gold tokens
  oliveGold: '#8B6D3B',
  oliveGoldLight: '#F3EAD7',

  // Deep forest surface (hero & launch screen)
  forestSurface: '#264B38',
  forestForeground: '#F6F1E7',
  forestMuted: '#C9DBD0',

  // Destructive actions
  destructive: '#A64238',
  destructiveForeground: '#FAF7F0',

  // Borders and input outlines
  border: '#DFD4C2',
  input: '#E7DEC9',
};

const dark: typeof light = {
  // Legacy aliases
  text: '#F2ECE1',
  tint: '#6FA989',

  // Core surfaces (deep nocturnal forest-charcoal)
  background: '#151B17',
  foreground: '#F2ECE1',

  // Cards / elevated surfaces
  card: '#1E2722',
  cardForeground: '#F2ECE1',

  // Primary action color (soft botanical sage)
  primary: '#4E8A6A',
  primaryForeground: '#F6F1E7',

  // Secondary surfaces
  secondary: '#28332C',
  secondaryForeground: '#E2D8C8',

  // Muted elements
  muted: '#232C26',
  mutedForeground: '#A69D8E',

  // Accent highlights
  accent: '#233B2E',
  accentForeground: '#A6D6BA',

  // Warm sand-brown tokens
  brown: '#C9A183',
  brownLight: '#332820',
  brownBorder: '#4B3C31',

  // Herbal sage tokens
  sage: '#6FA989',
  sageLight: '#21372B',

  // Warm muted gold tokens
  oliveGold: '#CFAF72',
  oliveGoldLight: '#332C1E',

  // Deep forest surface
  forestSurface: '#132A1F',
  forestForeground: '#F4EFE6',
  forestMuted: '#A7C4B3',

  // Destructive actions
  destructive: '#D1675C',
  destructiveForeground: '#FAF7F0',

  // Borders and input outlines
  border: '#2E3A33',
  input: '#28332C',
};

const colors = {
  light,
  dark,
  radius: 16,
};

export default colors;
