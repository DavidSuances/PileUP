export const RED = '#C8322A';
export const SUN = '#FFD23F';

export function colors(dark: boolean) {
  return dark
    ? { bg: '#141312', card: '#1D1B19', ink: '#F3EFE9', muted: '#B7AFA6', line: '#2E2B28' }
    : { bg: '#FFFFFF', card: '#FFFFFF', ink: '#1B1A19', muted: '#5E5852', line: '#E7E2DC' };
}
