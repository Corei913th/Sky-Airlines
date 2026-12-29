export const APP_NAME = 'Sky Airlines';

export const METADATA = {
  TITLE: APP_NAME,
  DESCRIPTION: 'Application de réservation de vols de la compagnie Sky Airlines',
  URL: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  KEYWORDS: 'vols, airlines, sky, réservation',
  THEME_COLORS: {
    light: '#ffffff',
    dark: '#09090b',
  },
};

export const STORAGE_KEY_NAME = 'sky-airlines-session';
