import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Hanzi, Pinyin } from '@/components/ToneText';
import { DEFAULT_SETTINGS, PALETTES, SWATCHES, type PaletteId, type ToneColors, useSettings } from '@/lib/settings';
import { RED, colors } from '@/lib/theme';

const TONE_NAMES = ['1.º tono (alto)', '2.º tono (sube)', '3.º tono (baja y sube)', '4.º tono (cae)', 'Tono neutro'];
const PREVIEW = { hanzi: '你好吗', pinyin: 'nǐ hǎo ma' };
const PREVIEW2 = { hanzi: '中国人', pinyin: 'Zhōngguórén' };
const PREVIEW3 = { hanzi: '谢谢', pinyin: 'xièxie' };

export default function Ajustes() {
  const { settings, update, tones, dark } = useSettings();
  const c = colors(dark);
  const theme = dark ? 'dark' : 'light';
  const [editing, setEditing] = useState<number | null>(null);

  const choosePalette = (id: PaletteId) => {
    setEditing(null);
    if (id === 'custom' && settings.palette !== 'custom') {
      // La paleta personalizada parte de la que estabas usando.
      const base = PALETTES.find((p) => p.id === settings.palette) ?? PALETTES[0];
      update({ palette: 'custom', custom: { light: base.light, dark: base.dark } });
    } else update({ palette: id });
  };

  const setTone = (i: number, color: string) => {
    const next = [...settings.custom[theme]] as ToneColors;
    next[i] = color;
    update({ custom: { ...settings.custom, [theme]: next } });
  };

  return (
    <View style={[s.root, { backgroundColor: c.bg }]}>
      <SafeAreaView edges={['top']} style={s.band}>
        <View style={[s.wrap, s.topRow]}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={({ pressed }) => [s.back, { opacity: pressed ? 0.7 : 1 }]}
            accessibilityRole="button"
          >
            <Text style={s.backText}>Volver</Text>
          </Pressable>
          <Text style={s.title} accessibilityRole="header">
            Ajustes
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.wrap}>
          <View style={[s.card, { backgroundColor: c.card, borderColor: c.line }]}>
            {[PREVIEW, PREVIEW2, PREVIEW3].map((p) => (
              <View key={p.hanzi} style={s.previewRow}>
                <Hanzi hanzi={p.hanzi} pinyin={p.pinyin} ink={c.ink} style={s.previewHanzi} />
                <Pinyin text={p.pinyin} ink={c.ink} style={{ fontSize: 20 }} />
              </View>
            ))}
          </View>

          <Text style={[s.h2, { color: c.ink }]}>Colores de los tonos</Text>
          <View style={s.options}>
            {[...PALETTES.map((p) => ({ id: p.id as PaletteId, name: p.name, sw: p[theme] })), { id: 'custom' as PaletteId, name: 'Personalizada', sw: settings.custom[theme] }].map((p) => {
              const on = settings.palette === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => choosePalette(p.id)}
                  style={[s.option, { borderColor: on ? c.ink : c.line, backgroundColor: c.card }]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                >
                  <View style={s.dots}>
                    {p.sw.slice(0, 4).map((col, i) => (
                      <View key={i} style={[s.dot, { backgroundColor: col }]} />
                    ))}
                  </View>
                  <Text style={[s.optionText, { color: c.ink }]}>{p.name}</Text>
                </Pressable>
              );
            })}
          </View>

          {settings.palette === 'custom' && (
            <View style={[s.card, { backgroundColor: c.card, borderColor: c.line, marginTop: 12 }]}>
              <Text style={{ color: c.muted, marginBottom: 4 }}>
                Toca un tono para cambiar su color. Se guarda por separado para el modo {dark ? 'oscuro' : 'claro'}.
              </Text>
              {TONE_NAMES.map((name, i) => (
                <View key={name}>
                  <Pressable
                    onPress={() => setEditing(editing === i ? null : i)}
                    style={[s.toneRow, { borderColor: c.line }]}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: editing === i }}
                  >
                    <View style={[s.bigDot, { backgroundColor: tones[i] }]} />
                    <Text style={{ color: c.ink, fontSize: 16, flex: 1 }}>{name}</Text>
                    <Text style={{ color: c.muted }}>{editing === i ? 'Cerrar' : 'Cambiar'}</Text>
                  </Pressable>
                  {editing === i && (
                    <View style={s.swatches}>
                      {SWATCHES[theme].map((col) => (
                        <Pressable
                          key={col}
                          onPress={() => setTone(i, col)}
                          style={[s.swatch, { backgroundColor: col, borderColor: tones[i] === col ? c.ink : 'transparent' }]}
                          accessibilityRole="button"
                          accessibilityLabel={`Color ${col}`}
                        />
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          <Text style={[s.h2, { color: c.ink }]}>Dónde se usan</Text>
          <View style={[s.card, { backgroundColor: c.card, borderColor: c.line }]}>
            <View style={s.switchRow}>
              <Text style={[s.switchText, { color: c.ink }]}>Colorear los caracteres</Text>
              <Switch value={settings.colorHanzi} onValueChange={(v) => update({ colorHanzi: v })} accessibilityLabel="Colorear los caracteres" />
            </View>
            <View style={s.switchRow}>
              <Text style={[s.switchText, { color: c.ink }]}>Colorear el pinyin</Text>
              <Switch value={settings.colorPinyin} onValueChange={(v) => update({ colorPinyin: v })} accessibilityLabel="Colorear el pinyin" />
            </View>
          </View>

          <Pressable
            onPress={() => {
              setEditing(null);
              update(DEFAULT_SETTINGS);
            }}
            style={({ pressed }) => [s.reset, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}
            accessibilityRole="button"
          >
            <Text style={{ color: c.ink, fontWeight: '600' }}>Restablecer los colores originales</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  band: { backgroundColor: RED, paddingHorizontal: 16, paddingBottom: 18 },
  wrap: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14 },
  back: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
  },
  backText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  title: { color: '#FFFFFF', fontSize: 30, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 48 },
  card: { borderWidth: 1, borderRadius: 18, padding: 18, gap: 8 },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
  previewHanzi: { fontSize: 40, lineHeight: 52 },
  h2: { fontSize: 20, fontWeight: '700', marginTop: 26, marginBottom: 10 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { borderWidth: 2, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14, minHeight: 44, gap: 6, minWidth: 140 },
  optionText: { fontWeight: '600', fontSize: 15 },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 16, height: 16, borderRadius: 8 },
  toneRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderTopWidth: 1 },
  bigDot: { width: 24, height: 24, borderRadius: 12 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 12 },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 3 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, gap: 12 },
  switchText: { fontSize: 16, flex: 1 },
  reset: { marginTop: 20, borderWidth: 1.5, borderRadius: 12, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
});
