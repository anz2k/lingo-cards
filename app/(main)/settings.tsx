import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Sun, Moon, Smartphone, Trash2 } from 'lucide-react-native';
import { useLingoStore } from '../../store/useLingoStore';
import { LanguagePicker } from '../../components/LanguagePicker';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ThemeColors, ThemePreference } from '../../constants/theme';

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}[] = [
  { value: 'system', label: 'Süsteem', Icon: Smartphone },
  { value: 'light', label: 'Hele', Icon: Sun },
  { value: 'dark', label: 'Tume', Icon: Moon },
];

export default function SettingsScreen() {
  const router = useRouter();
  const profile = useLingoStore((state) => state.profile);
  const updateProfile = useLingoStore((state) => state.updateProfile);
  const setThemePreference = useLingoStore((state) => state.setThemePreference);
  const resetAllData = useLingoStore((state) => state.resetAllData);

  const { colors, preference } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [name, setName] = useState(profile?.name ?? '');
  const [nativeLanguage, setNativeLanguage] = useState(profile?.nativeLanguage ?? '');
  const [learningLanguage, setLearningLanguage] = useState(
    profile?.learningLanguages[0] ?? ''
  );

  const handleSaveProfile = () => {
    if (!name.trim() || !nativeLanguage.trim() || !learningLanguage.trim()) {
      Alert.alert('Puuduvad andmed', 'Palun täida kõik profiili väljad.');
      return;
    }

    updateProfile({
      name: name.trim(),
      nativeLanguage: nativeLanguage.trim(),
      learningLanguages: [learningLanguage.trim()],
    });

    Alert.alert('Salvestatud', 'Sinu profiili andmed on uuendatud.');
  };

  const handleResetAllData = () => {
    Alert.alert(
      'Kustuta kõik andmed',
      'Kas oled kindel? See kustutab jäädavalt sinu profiili, kõik kaardipakid ja õppimisstatistika.',
      [
        { text: 'Tühista', style: 'cancel' },
        {
          text: 'Kustuta kõik',
          style: 'destructive',
          onPress: () => {
            resetAllData();
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Välimus</Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map(({ value, label, Icon }) => {
              const active = preference === value;
              return (
                <TouchableOpacity
                  key={value}
                  style={[styles.themeOption, active && styles.themeOptionActive]}
                  onPress={() => setThemePreference(value)}
                  accessibilityRole="button"
                  accessibilityLabel={`Teema: ${label}`}
                >
                  <Icon
                    size={20}
                    color={active ? colors.primary : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.themeOptionText,
                      active && styles.themeOptionTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Profiil</Text>

          <Text style={styles.label}>Nimi</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Sinu nimi"
            placeholderTextColor={colors.textMuted}
            autoCorrect={false}
          />

          <Text style={styles.label}>Emakeel</Text>
          <LanguagePicker
            value={nativeLanguage}
            onSelect={setNativeLanguage}
            placeholder="Vali emakeel"
          />

          <Text style={styles.label}>Peamine õpitav keel</Text>
          <LanguagePicker
            value={learningLanguage}
            onSelect={setLearningLanguage}
            placeholder="Vali õpitav keel"
          />

          <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
            <Text style={styles.saveButtonText}>Salvesta profiil</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, styles.dangerCard]}>
          <Text style={styles.dangerTitle}>Andmete haldus</Text>
          <Text style={styles.dangerDescription}>
            Kõik andmed salvestatakse ainult sinu seadmesse. Soovi korral saad kogu rakenduse
            lähtestada.
          </Text>
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleResetAllData}
            accessibilityRole="button"
            accessibilityLabel="Kustuta kõik andmed"
          >
            <Trash2 size={18} color="#FFF" />
            <Text style={styles.dangerButtonText}>Kustuta kõik andmed</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 16, paddingBottom: 40, gap: 16 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.textPrimary,
      marginBottom: 16,
    },
    themeRow: {
      flexDirection: 'row',
      gap: 10,
    },
    themeOption: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: colors.surfaceElevated,
      alignItems: 'center',
      gap: 6,
    },
    themeOptionActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    themeOptionText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    themeOptionTextActive: {
      color: colors.primary,
    },
    label: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.inputBackground,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      color: colors.textPrimary,
      marginBottom: 20,
    },
    saveButton: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 4,
    },
    saveButtonText: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: 'bold',
    },
    dangerCard: {
      borderWidth: 1,
      borderColor: colors.dangerSoft,
    },
    dangerTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.danger,
      marginBottom: 8,
    },
    dangerDescription: {
      fontSize: 14,
      color: colors.textMuted,
      marginBottom: 16,
    },
    dangerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.danger,
      padding: 14,
      borderRadius: 12,
    },
    dangerButtonText: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: 'bold',
    },
  });
