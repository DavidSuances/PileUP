import './storage';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

/** Tonos 1 a 4 y neutro (5). Índice 0 sin uso para que tone[n] sea el tono n. */
export type ToneColors = [string, string, string, string, string];

export type PaletteId = 'google' | 'pleco' | 'mono' | 'custom';

type Palette = { id: Exclude<PaletteId, 'custom'>; name: string; light: ToneColors; dark: ToneColors };

/**
 * Colores comprobados para contraste de texto (WCAG):
 * en claro, 4,5 o más sobre blanco; en oscuro, 7 o más sobre #141312.
 * Google: los tonos que Google usa para texto (el amarillo puro #FBBC05 no se lee sobre blanco).
 */
export const PALETTES: Palette[] = [
  {
    id: 'google',
    name: 'Google',
    light: ['#1A73E8', '#188038', '#B06000', '#D93025', '#5F6368'],
    dark: ['#8AB4F8', '#81C995', '#FDD663', '#F28B82', '#9AA0A6'],
  },
  {
    id: 'pleco',
    name: 'Clásica',
    light: ['#C93A30', '#2A7D35', '#2C62C9', '#8E44AD', '#6B6560'],
    dark: ['#FF7A70', '#5CC46A', '#7BA4FF', '#C08CE0', '#A8A29C'],
  },
  {
    id: 'mono',
    name: 'Sin color',
    light: ['#1B1A19', '#1B1A19', '#1B1A19', '#1B1A19', '#1B1A19'],
    dark: ['#F3EFE9', '#F3EFE9', '#F3EFE9', '#F3EFE9', '#F3EFE9'],
  },
];

/** Colores que se pueden elegir tono a tono en la paleta personalizada (todos legibles en su tema). */
export const SWATCHES = {
  light: ['#1A73E8', '#188038', '#B06000', '#D93025', '#8E44AD', '#2C62C9', '#C93A30', '#2A7D35', '#00796B', '#5F6368', '#1B1A19'],
  dark: ['#8AB4F8', '#81C995', '#FDD663', '#F28B82', '#C08CE0', '#7BA4FF', '#FF7A70', '#5CC46A', '#4DD0C4', '#9AA0A6', '#F3EFE9'],
};

export type Settings = {
  palette: PaletteId;
  custom: { light: ToneColors; dark: ToneColors };
  colorHanzi: boolean;
  colorPinyin: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  palette: 'google',
  custom: { light: PALETTES[0].light, dark: PALETTES[0].dark },
  colorHanzi: true,
  colorPinyin: true,
};

const KEY = 'pileup.settings.v1';

function load(): Settings {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const s = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...s, custom: { ...DEFAULT_SETTINGS.custom, ...s.custom } };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

type Ctx = {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  /** Colores de tono del tema actual (índice 0 = tono 1). */
  tones: ToneColors;
  dark: boolean;
};

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const dark = useColorScheme() === 'dark';
  const [settings, setSettings] = useState<Settings>(load);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
      } catch {
        // Sin almacenamiento: los ajustes duran hasta cerrar la app.
      }
      return next;
    });
  }, []);

  const tones = useMemo<ToneColors>(() => {
    const theme = dark ? 'dark' : 'light';
    if (settings.palette === 'custom') return settings.custom[theme];
    return (PALETTES.find((p) => p.id === settings.palette) ?? PALETTES[0])[theme];
  }, [settings, dark]);

  const value = useMemo(() => ({ settings, update, tones, dark }), [settings, update, tones, dark]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings fuera de SettingsProvider');
  return ctx;
}
