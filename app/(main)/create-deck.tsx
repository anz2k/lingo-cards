import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useLingoStore } from '../../store/useLingoStore';

export default function CreateDeck() {
  const router = useRouter();
  const { profile, addDeck } = useLingoStore();
  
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
      cards: []
    });

    router.back();
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.content}>
        <Text style={styles.title}>Uus kaardipakk</Text>
        
        <Text style={styles.label}>Paki nimi:</Text>
        <TextInput
          style={styles.input}
          placeholder="Näiteks: Minu esimene pakk"
          placeholderTextColor="#A0AEC0"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Õpitav keel:</Text>
        <TextInput
          style={styles.input}
          placeholder="Näiteks: Hispaania"
          placeholderTextColor="#A0AEC0"
          value={language}
          onChangeText={setLanguage}
        />

        <TouchableOpacity style={styles.button} onPress={handleCreate}>
          <Text style={styles.buttonText}>Loo pakk</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 24, justifyContent: 'center', flex: 1 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2D3748', marginBottom: 24, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: '600', color: '#4A5568', marginBottom: 8 },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#48BB78',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});
