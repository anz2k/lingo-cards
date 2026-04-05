import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useLingoStore } from '../../store/useLingoStore';

export default function ImportDeck() {
  const router = useRouter();
  const { addDeck, addCard } = useLingoStore();
  
  const [importText, setImportText] = useState('');

  const handleImport = () => {
    try {
      // Very simple JSON import structure parsing, or simple text parsing.
      // We will expect JSON: { "title": "...", "language": "...", "cards": [ { "wordNative": "..", "wordTranslation": ".." } ] }
      const parsed = JSON.parse(importText);
      
      if (!parsed.title || !parsed.language || !Array.isArray(parsed.cards)) {
        throw new Error("Vigane struktuur");
      }

      // 1. Create a dummy deck to get ID (Zustand logic uses Date.now and handles it)
      // Actually our addDeck doesn't return the ID. Let's just create it directly via getState or update function.
      const newDeckId = Date.now().toString();
      
      useLingoStore.setState((state) => {
        const newDeck = {
          id: newDeckId,
          title: parsed.title,
          language: parsed.language,
          // inject ID and progress into parsed cards
          cards: parsed.cards.map((c: any, index: number) => ({
            id: newDeckId + '-' + index,
            wordNative: c.wordNative,
            wordTranslation: c.wordTranslation,
            progress: 0
          }))
        };
        return { decks: [...state.decks, newDeck] };
      });

      Alert.alert('Edukalt imporditud!', 'Uus pakk on lisatud sinu kollektsiooni.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e) {
       Alert.alert('Viga', 'Imporditav tekst peab olema korrektne JSON formaat uue paki infoga.');
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Impordi kaardipakk</Text>
        <Text style={styles.description}>
          Kopeeri ja kleebi siia jagatud paki JSON kood.
        </Text>

        <TextInput
          style={styles.input}
          multiline
          placeholder={'{\n  "title": "Värvid",\n  "language": "Inglise",\n  "cards": [\n    { "wordNative": "punane", "wordTranslation": "red" }\n  ]\n}'}
          value={importText}
          onChangeText={setImportText}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity style={styles.importButton} onPress={handleImport}>
          <Text style={styles.importButtonText}>Impordi Andmed</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2D3748', marginBottom: 8 },
  description: { fontSize: 16, color: '#718096', marginBottom: 24 },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    borderRadius: 12,
    padding: 16,
    height: 300,
    textAlignVertical: 'top',
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    color: '#2D3748',
    marginBottom: 24,
  },
  importButton: {
    backgroundColor: '#9F7AEA',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  importButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});
