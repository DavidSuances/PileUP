import { Link } from 'expo-router';
import * as Speech from 'expo-speech';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Hanzi, Pinyin } from '@/components/ToneText';
import { ENTRIES, type Entry, search } from '@/lib/dictionary';
import { useSettings } from '@/lib/settings';
import { isSupabaseConfigured } from '@/lib/supabase';
import { RED, SUN, colors } from '@/lib/theme';

export default function Home() {
  const { dark } = useSettings();
  const c = colors(dark);

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Entry>(ENTRIES[0]);
  const results = useMemo(() => search(query), [query]);
  const notFound = query.trim().length > 0 && results.length === 0;

  const pick = (e: Entry) => {
    setSelected(e);
    setQuery('');
  };

  const speak = (text: string) => {
    Speech.stop();
    Speech.speak(text, { language: 'zh-CN', rate: 0.8 });
  };

  return (
    <View style={[s.root, { backgroundColor: c.bg }]}>
      <SafeAreaView edges={['top']} style={s.band}>
        <View style={s.wrap}>
          <View style={s.topRow}>
            <Text style={s.title} accessibilityRole="header">
              Pile<Text style={{ color: SUN }}>Up</Text>
            </Text>
            <Link href="/ajustes" asChild>
              <Pressable style={s.settings} accessibilityRole="button">
                <Text style={s.settingsText}>Ajustes</Text>
              </Pressable>
            </Link>
          </View>
          <Text style={s.sub}>Diccionario español y chino. Busca en español, en pinyin o con caracteres.</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="estudiar, xuexi o 学习"
            placeholderTextColor="#8A837C"
            style={s.input}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            onSubmitEditing={() => results[0] && pick(results[0])}
            accessibilityLabel="Buscar"
          />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.wrap}>
          {query.trim() ? (
            <View style={[s.card, { backgroundColor: c.card, borderColor: c.line }]}>
              {notFound ? (
                <Text style={{ color: c.muted }}>«{query.trim()}» aún no está en el diccionario de prueba.</Text>
              ) : (
                results.map((e) => (
                  <Pressable
                    key={e.hanzi}
                    onPress={() => pick(e)}
                    style={({ pressed }) => [s.row, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}
                    accessibilityRole="button"
                  >
                    <Hanzi hanzi={e.hanzi} pinyin={e.pinyin} ink={c.ink} style={s.rowHanzi} />
                    <View style={{ flex: 1 }}>
                      <Pinyin text={e.pinyin} ink={c.ink} style={{ fontSize: 15 }} />
                      <Text style={{ color: c.muted }} numberOfLines={1}>
                        {e.meanings.join('; ')}
                      </Text>
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          ) : (
            <View style={[s.card, { backgroundColor: c.card, borderColor: c.line }]}>
              <Hanzi hanzi={selected.hanzi} pinyin={selected.pinyin} ink={c.ink} style={s.hanzi} />
              <Pinyin text={selected.pinyin} ink={c.ink} style={{ fontSize: 24 }} />
              <Text style={[s.meaning, { color: c.ink }]}>{selected.meanings.join('; ')}</Text>
              <Pressable
                onPress={() => speak(selected.hanzi)}
                style={({ pressed }) => [s.button, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}
                accessibilityRole="button"
              >
                <Text style={[s.buttonText, { color: c.ink }]}>Escuchar</Text>
              </Pressable>
            </View>
          )}

          <Text style={[s.h2, { color: c.ink }]}>Palabras para probar</Text>
          <View style={s.chips}>
            {ENTRIES.map((e) => (
              <Pressable
                key={e.hanzi}
                onPress={() => pick(e)}
                style={({ pressed }) => [s.chip, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}
                accessibilityRole="button"
              >
                <Hanzi hanzi={e.hanzi} pinyin={e.pinyin} ink={c.ink} style={s.chipHanzi} />
                <Text style={{ color: c.ink }}>{e.meanings[0]}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[s.foot, { color: c.muted }]}>
            PileUp 0.2 · 34 palabras de prueba del HSK 1, traducción generada con IA sin verificar.{'\n'}
            Servidor: {isSupabaseConfigured ? 'conectado' : 'sin configurar'}.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  band: { backgroundColor: RED, paddingHorizontal: 16, paddingBottom: 20 },
  wrap: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  title: { color: '#FFFFFF', fontSize: 40, fontWeight: '800' },
  settings: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
  },
  settingsText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  sub: { color: '#FFFFFF', opacity: 0.9, marginTop: 2, marginBottom: 14, fontSize: 15 },
  input: {
    backgroundColor: '#FFFFFF',
    color: '#1B1A19',
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 48,
    fontSize: 16,
  },
  scroll: { padding: 16, paddingBottom: 48 },
  card: { borderWidth: 1, borderRadius: 18, padding: 20, gap: 6 },
  hanzi: { fontSize: 72, lineHeight: 88 },
  meaning: { fontSize: 18, marginTop: 2 },
  button: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderRadius: 12,
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginTop: 10,
  },
  buttonText: { fontWeight: '600', fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, borderBottomWidth: 1 },
  rowHanzi: { fontSize: 28, minWidth: 64 },
  h2: { fontSize: 22, fontWeight: '700', marginTop: 28, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 12,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  chipHanzi: { fontSize: 18 },
  foot: { fontSize: 13, marginTop: 28, lineHeight: 19 },
});
