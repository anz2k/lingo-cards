import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useLingoStore } from '../store/useLingoStore';

export default function Onboarding() {
  const router = useRouter();
  const setProfile = useLingoStore((state) => state.setProfile);

  const [name, setName] = useState('');
  const [nativeLanguage, setNativeLanguage] = useState('');
  const [learningLanguage, setLearningLanguage] = useState('');

  const handleFinish = () => {
    if (!name.trim() || !nativeLanguage.trim() || !learningLanguage.trim()) {
      alert('Palun täida kõik väljad!');
      return;
    }

    setProfile({
      id: Date.now().toString(),
      name: name.trim(),
      nativeLanguage: nativeLanguage.trim(),
      learningLanguages: [learningLanguage.trim()],
    });

    router.replace('/(main)/dashboard');
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
            value={name}
            onChangeText={setName}
            autoCorrect={false}
          />

          <Text style={styles.label}>Mis on sinu emakeel?</Text>
          <TextInput
            style={styles.input}
            placeholder="Näiteks: Eesti"
            value={nativeLanguage}
            onChangeText={setNativeLanguage}
            autoCorrect={false}
          />

          <Text style={styles.label}>Mis keelt sa soovid õppida?</Text>
          <TextInput
            style={styles.input}
            placeholder="Näiteks: Inglise"
            value={learningLanguage}
            onChangeText={setLearningLanguage}
            autoCorrect={false}
          />

          <TouchableOpacity style={styles.button} onPress={handleFinish}>
            <Text style={styles.buttonText}>Alusta õppimist!</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA', // Clean light gray/blue vibe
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
    color: '#2D3748', // Tailwind Gray-800
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#718096', // Tailwind Gray-500
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#EDF2F7',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
  },
  button: {
    backgroundColor: '#4299E1', // Cheerful blue
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 32,
    shadowColor: '#4299E1',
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
