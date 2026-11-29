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
} from 'react-native';
import { useRouter } from 'expo-router';
import { useLingoStore } from '../../store/useLingoStore';
import { LanguagePicker } from '../../components/LanguagePicker';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ThemeColors } from '../../constants/theme';

export default function CreateDeck() {
  const router = useRouter();
  const profile = useLingoStore((state) => state.profile);
  const addDeck = useLingoStore((state) => state.addDeck);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState(profile?.learningLanguages[0] || '');

  const handleCreate = () => {
    if (!title.trim() || !language.trim()) {
      Alert.alert('Viga', 'Palun täida nime ja keele väljad.');
      return;
    }

    addDeck({
      title: title.trim(),
      language: language.trim(),
      cards: [],
    });

    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Uus kaardipakk</Text>

        <Text style={styles.label}>Paki nimi:</Text>
        <TextInput
          style={styles.input}
          placeholder="Näiteks: Minu esimene pakk"
          placeholderTextColor={colors.textMuted}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Õpitav keel:</Text>
        <LanguagePicker
          value={language}
          onSelect={setLanguage}
          placeholder="Vali keel nimekirjast"
        />

        <TouchableOpacity style={styles.button} onPress={handleCreate}>
          <Text style={styles.buttonText}>Loo pakk</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24, justifyContent: 'center', flex: 1 },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.textPrimary,
      marginBottom: 24,
      textAlign: 'center',
    },
    label: { fontSize: 16, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      color: colors.textPrimary,
      marginBottom: 24,
    },
    button: {
      backgroundColor: colors.success,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 16,
    },
    buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  });
