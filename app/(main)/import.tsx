import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CloudDownload, FileJson } from 'lucide-react-native';
import { useLingoStore } from '../../store/useLingoStore';
import { IMPORT_LIMITS, parseAndValidateDeckImport } from '../../utils/deckSerialization';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ThemeColors } from '../../constants/theme';

const SHARE_CODE_REGEX = /^[A-Z0-9-]{4,16}$/;

export default function ImportDeck() {
  const router = useRouter();
  const { code: initialCode } = useLocalSearchParams<{ code?: string }>();
  const addDeck = useLingoStore((state) => state.addDeck);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [tab, setTab] = useState<'code' | 'json'>('code');
  const [shareCode, setShareCode] = useState(
    typeof initialCode === 'string' ? initialCode.toUpperCase() : ''
  );
  const [loadingCode, setLoadingCode] = useState(false);
  const [importText, setImportText] = useState('');

  const handleImportByCode = async () => {
    const normalized = shareCode.trim().toUpperCase();
    if (!SHARE_CODE_REGEX.test(normalized)) {
      Alert.alert('Vigane kood', 'Sisesta korrektne jagamiskood (nt KOER-42).');
      return;
    }

    const baseUrl = (process.env.EXPO_PUBLIC_PORTAL_URL ?? '').trim().replace(/\/+$/, '');
    if (!baseUrl) {
      Alert.alert(
        'Portaal pole seadistatud',
        'Lisa .env faili EXPO_PUBLIC_PORTAL_URL (nt https://sinu-portaal.vercel.app).'
      );
      return;
    }

    setLoadingCode(true);
    try {
      const response = await fetch(
        `${baseUrl}/api/decks/${encodeURIComponent(normalized)}`,
        {
          headers: { Accept: 'application/json' },
        }
      );

      const rawText = await response.text();
      if (!response.ok) {
        let errMessage = 'Paki allalaadimine ebaõnnestus.';
        try {
          const parsedErr = JSON.parse(rawText) as { error?: string };
          if (parsedErr.error) errMessage = parsedErr.error;
        } catch {
          // keep fallback error message
        }
        Alert.alert('Pakki ei leitud', errMessage);
        return;
      }

      const result = parseAndValidateDeckImport(rawText);
      if (!result.ok) {
        Alert.alert('Vigased andmed', result.error);
        return;
      }

      addDeck({
        title: result.data.title,
        language: result.data.language,
        cards: result.data.cards,
      });

      Alert.alert(
        'Pakk alla laaditud!',
        `Pakk "${result.data.title}" (${result.data.cards.length} kaarti) on nüüd sinu avalehel.`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch {
      Alert.alert(
        'Võrguviga',
        'Portaaliga ei saadud ühendust. Kontrolli internetiühendust ja proovi uuesti.'
      );
    } finally {
      setLoadingCode(false);
    }
  };

  const handleImportJson = () => {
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
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabButton, tab === 'code' && styles.tabButtonActive]}
            onPress={() => setTab('code')}
            accessibilityRole="button"
          >
            <CloudDownload
              size={18}
              color={tab === 'code' ? colors.primary : colors.textMuted}
            />
            <Text style={[styles.tabText, tab === 'code' && styles.tabTextActive]}>
              Jagamiskoodiga
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, tab === 'json' && styles.tabButtonActive]}
            onPress={() => setTab('json')}
            accessibilityRole="button"
          >
            <FileJson size={18} color={tab === 'json' ? colors.primary : colors.textMuted} />
            <Text style={[styles.tabText, tab === 'json' && styles.tabTextActive]}>
              JSON tekstiga
            </Text>
          </TouchableOpacity>
        </View>

        {tab === 'code' ? (
          <View style={styles.card}>
            <Text style={styles.title}>Laadi pakk koodiga</Text>
            <Text style={styles.description}>
              Sisesta vanema või õpetaja antud jagamiskood (nt ABCD-42).
            </Text>

            <TextInput
              style={styles.codeInput}
              value={shareCode}
              onChangeText={(text) => setShareCode(text.toUpperCase())}
              placeholder="ABCD-42"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={16}
            />

            <TouchableOpacity
              style={[styles.importButton, loadingCode && { opacity: 0.7 }]}
              onPress={handleImportByCode}
              disabled={loadingCode}
              accessibilityRole="button"
              accessibilityLabel="Laadi kaardipakk koodiga"
            >
              {loadingCode ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.importButtonText}>Laadi pakk alla</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.title}>Impordi JSON</Text>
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
              onPress={handleImportJson}
              accessibilityRole="button"
              accessibilityLabel="Impordi kaardipaki andmed"
            >
              <Text style={styles.importButtonText}>Impordi Andmed</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, gap: 16 },
    tabRow: {
      flexDirection: 'row',
      gap: 10,
    },
    tabButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.border,
    },
    tabButtonActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    tabText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    tabTextActive: {
      color: colors.primary,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
    },
    title: { fontSize: 22, fontWeight: 'bold', color: colors.textPrimary, marginBottom: 8 },
    description: { fontSize: 15, color: colors.textMuted, marginBottom: 20 },
    codeInput: {
      backgroundColor: colors.inputBackground,
      borderRadius: 12,
      padding: 16,
      fontSize: 24,
      fontWeight: 'bold',
      letterSpacing: 4,
      textAlign: 'center',
      color: colors.textPrimary,
      marginBottom: 20,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    input: {
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      height: 260,
      textAlignVertical: 'top',
      fontSize: 14,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
      color: colors.textPrimary,
      marginBottom: 20,
    },
    importButton: {
      backgroundColor: colors.purple,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    importButtonText: { color: '#FFF', fontSize: 17, fontWeight: 'bold' },
  });
