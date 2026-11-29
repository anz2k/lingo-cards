import React, { useMemo, useState } from 'react';
import {
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useLingoStore } from '../../store/useLingoStore';
import { IMPORT_LIMITS, parseAndValidateDeckImport } from '../../utils/deckSerialization';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ThemeColors } from '../../constants/theme';

export default function ImportDeck() {
  const router = useRouter();
  const addDeck = useLingoStore((state) => state.addDeck);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [importText, setImportText] = useState('');

  const handleImport = () => {
    const result = parseAndValidateDeckImport(importText);

    if (!result.ok) {
      Alert.alert('Vigane import', result.error);
      return;
    }

    addDeck({
      title: result.data.title,
      language: result.data.language,
      cards: result.data.cards,
    });

    Alert.alert(
      'Edukalt imporditud!',
      `Pakk "${result.data.title}" (${result.data.cards.length} kaarti) on lisatud sinu kollektsiooni.`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Impordi kaardipakk</Text>
        <Text style={styles.description}>
          Kopeeri ja kleebi siia jagatud paki JSON kood.
        </Text>

        <TextInput
          style={styles.input}
          multiline
          maxLength={IMPORT_LIMITS.MAX_JSON_BYTES}
          placeholder={
            '{\n  "title": "Värvid",\n  "language": "inglise",\n  "cards": [\n    { "wordNative": "punane", "wordTranslation": "red" }\n  ]\n}'
          }
          placeholderTextColor={colors.textMuted}
          value={importText}
          onChangeText={setImportText}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity
          style={styles.importButton}
          onPress={handleImport}
          accessibilityRole="button"
          accessibilityLabel="Impordi kaardipaki andmed"
        >
          <Text style={styles.importButtonText}>Impordi Andmed</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24 },
    title: { fontSize: 24, fontWeight: 'bold', color: colors.textPrimary, marginBottom: 8 },
    description: { fontSize: 16, color: colors.textMuted, marginBottom: 24 },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      height: 300,
      textAlignVertical: 'top',
      fontSize: 14,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
      color: colors.textPrimary,
      marginBottom: 24,
    },
    importButton: {
      backgroundColor: colors.purple,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    importButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  });
