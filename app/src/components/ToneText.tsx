import { Text, type TextStyle } from 'react-native';

import { syllables } from '@/lib/dictionary';
import { useSettings } from '@/lib/settings';

/** Tonos de cada carácter, sacados del pinyin de la palabra. Si no cuadran, devuelve null. */
export function charTones(hanzi: string, pinyin: string): number[] | null {
  const tones = syllables(pinyin)
    .filter((s) => s.tone !== 0)
    .map((s) => s.tone);
  return tones.length === [...hanzi].length ? tones : null;
}

/** Caracteres coloreados por tono, según los ajustes. */
export function Hanzi({ hanzi, pinyin, ink, style }: { hanzi: string; pinyin: string; ink: string; style?: TextStyle }) {
  const { settings, tones } = useSettings();
  const t = settings.colorHanzi ? charTones(hanzi, pinyin) : null;
  return (
    <Text style={[style, { color: ink }]} accessibilityLabel={hanzi}>
      {[...hanzi].map((ch, i) => (
        <Text key={i} style={t ? { color: tones[t[i] - 1] } : undefined}>
          {ch}
        </Text>
      ))}
    </Text>
  );
}

/** Pinyin coloreado por tono, según los ajustes. */
export function Pinyin({ text, ink, style }: { text: string; ink: string; style?: TextStyle }) {
  const { settings, tones } = useSettings();
  return (
    <Text style={[{ fontWeight: '600' }, style, { color: ink }]}>
      {syllables(text).map((p, i) => (
        <Text key={i} style={settings.colorPinyin && p.tone !== 0 ? { color: tones[p.tone - 1] } : undefined}>
          {p.text}
        </Text>
      ))}
    </Text>
  );
}
