import * as Speech from 'expo-speech';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ENTRIES, type Entry, search, syllables } from '@/lib/dictionary';
import { isSupabaseConfigured } from '@/lib/supabase';

const RED = '#C8322A';
const SUN = '#FFD23F';
const TONE = ['inherit', '#D6453B', '#D88A00', '#2F8A3B', '#2C62C9', '#8A837C'] as const;

export default function Home() {
  const dark = useColorScheme() === 'dark';
  const c = dark
    ? { bg: '#141312', card: '#1D1B19', ink: '#F3EFE9', muted: '#B7AFA6', line: '#2E2B28' }
    : { bg: '#FFFFFF', card: '#FFFFFF', ink: '#1B1A19', muted: '#5E5852', line: '#E7E2DC' };

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Entry>(ENTRIES[0]);
  const results = useMemo(() => search(query), [query]);
  const notFound = query.trim().length > 0 && results.length === 0;

  const speak = (text: string) => {
    Speech.stop();
    Speech.speak(text, { language: 'zh-CN', rate: 0.8 });
  };

  return (
    <View style={[s.root, { backgroundColor: c.bg }]}>
      <SafeAreaView edges={['top']} style={s.band}>
        <View style={s.wrap}>
          <Text style={s.title} accessibilityRole="header">
            Pile<Text style={{ color: SUN }}>Up</Text>
          </Text>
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
            onSubmitEditing={() => results[0] && setSelected(results[0])}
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
                    onPress={() => {
                      setSelected(e);
                      setQuery('');
                    }}
                    style={({ pressed }) => [s.row, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}
                    accessibilityRole="button"
                  >
                    <Text style={[s.rowHanzi, { color: c.ink }]}>{e.hanzi}</Text>
                    <View style={{ flex: 1 }}>
                      <Pinyin text={e.pinyin} size={15} ink={c.ink} />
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
              <Text style={[s.hanzi, { color: c.ink }]}>{selected.hanzi}</Text>
              <Pinyin text={selected.pinyin} size={24} ink={c.ink} />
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
                onPress={() => {
                  setSelected(e);
                  setQuery('');
                }}
                style={({ pressed }) => [s.chip, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}
                accessibilityRole="button"
              >
                <Text style={[s.chipHanzi, { color: c.ink }]}>{e.hanzi}</Text>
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

function Pinyin({ text, size, ink }: { text: string; size: number; ink: string }) {
  return (
    <Text style={{ fontSize: size, fontWeight: '600' }}>
      {syllables(text).map((p, i) => (
        <Text key={i} style={{ color: p.tone === 0 ? ink : TONE[p.tone] }}>
          {p.text}
        </Text>
      ))}
    </Text>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  band: { backgroundColor: RED, paddingHorizontal: 16, paddingBottom: 20 },
  wrap: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  title: { color: '#FFFFFF', fontSize: 40, fontWeight: '800', marginTop: 16 },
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
