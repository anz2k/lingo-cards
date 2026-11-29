import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useLingoStore } from '../store/useLingoStore';
import { LanguagePicker } from '../components/LanguagePicker';
import { generateId } from '../utils/id';
import { useAppTheme } from '../hooks/useAppTheme';
import type { ThemeColors } from '../constants/theme';

export default function Onboarding() {
  const router = useRouter();
  const setProfile = useLingoStore((state) => state.setProfile);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [name, setName] = useState('');
  const [nativeLanguage, setNativeLanguage] = useState('');
  const [learningLanguage, setLearningLanguage] = useState('');

  const handleFinish = () => {
    if (!name.trim() || !nativeLanguage.trim() || !learningLanguage.trim()) {
      Alert.alert('Puuduvad andmed', 'Palun täida kõik väljad!');
      return;
    }

    setProfile({
      id: generateId(),
      name: name.trim(),
      nativeLanguage: nativeLanguage.trim(),
      learningLanguages: [learningLanguage.trim()],
    });

    router.replace('/(main)/dashboard');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>LingoCards 🚀</Text>
          <Text style={styles.subtitle}>Loome sulle profiili!</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Mis on sinu nimi?</Text>
          <TextInput
            style={styles.input}
            placeholder="Näiteks: Anna"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            autoCorrect={false}
          />

          <Text style={styles.label}>Mis on sinu emakeel?</Text>
          <LanguagePicker
            value={nativeLanguage}
            onSelect={setNativeLanguage}
            placeholder="Vali emakeel"
          />

          <Text style={styles.label}>Mis keelt sa soovid õppida?</Text>
          <LanguagePicker
            value={learningLanguage}
            onSelect={setLearningLanguage}
            placeholder="Vali õpitav keel"
          />

          <TouchableOpacity style={styles.button} onPress={handleFinish}>
            <Text style={styles.buttonText}>Alusta õppimist!</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 24,
    },
    headerContainer: {
      alignItems: 'center',
      marginBottom: 40,
    },
    title: {
      fontSize: 36,
      fontWeight: 'bold',
      color: colors.textPrimary,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 18,
      color: colors.textMuted,
    },
    formContainer: {
      backgroundColor: colors.surface,
      padding: 24,
      borderRadius: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
    },
    label: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 8,
      marginTop: 16,
    },
    input: {
      backgroundColor: colors.inputBackground,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      color: colors.textPrimary,
    },
    button: {
      backgroundColor: colors.primary,
      padding: 18,
      borderRadius: 16,
      alignItems: 'center',
      marginTop: 32,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    buttonText: {
      color: '#FFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
  });
