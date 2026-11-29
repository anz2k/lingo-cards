import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Alert, Share } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useLingoStore, Card } from '../../../store/useLingoStore';
import { serializeDeckForExport } from '../../../utils/deckSerialization';
import { Trash2, Plus, Share as ShareIcon } from 'lucide-react-native';

export default function DeckDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { decks, addCard, deleteCard, deleteDeck } = useLingoStore();
  const deck = decks.find(d => d.id === id);

  const [nativeWord, setNativeWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [emoji, setEmoji] = useState('');

  if (!deck) {
    return (
      <View style={styles.center}>
        <Text>Pakki ei leitud!</Text>
      </View>
    );
  }

  const handleAddCard = () => {
    if (!nativeWord.trim() || !translation.trim()) {
      Alert.alert('Viga', 'Mõlemad väljad (emakeel ja tõlge) peavad olema täidetud!');
      return;
    }
    
    // Only take the first character if someone copy-pastes multiple emojis, just to be safe.
    // Emojis can have variable length in JS, so it's a bit tricky, but we'll store the whole trimmed string for simplicity.
    const cleanEmoji = emoji.trim();

    addCard(deck.id, {
      wordNative: nativeWord.trim(),
      wordTranslation: translation.trim(),
      emoji: cleanEmoji || undefined,
    });
    setNativeWord('');
    setTranslation('');
    setEmoji('');
  };

  const handleDeleteDeck = () => {
    Alert.alert(
      'Kustuta pakk',
      'Oled sa kindel, et soovid selle paki kustutada?',
      [
        { text: 'Tühista', style: 'cancel' },
        { 
          text: 'Kustuta', 
          style: 'destructive', 
          onPress: () => {
            deleteDeck(deck.id);
            router.back();
          }
        }
      ]
    );
  };

  const handleExportDeck = async () => {
    try {
      const exportData = serializeDeckForExport(deck);
      await Share.share({
        message: exportData,
        title: `LingoCards: ${deck.title}`
      });
    } catch {
      Alert.alert('Viga', 'Paki eksportimine ebaõnnestus.');
    }
  };

  const renderCard = ({ item }: { item: Card }) => (
    <View style={styles.cardItem}>
      {item.emoji ? (
        <Text style={styles.cardEmoji}>{item.emoji}</Text>
      ) : null}
      <View style={styles.cardTexts}>
        <Text style={styles.nativeText}>{item.wordNative}</Text>
        <Text style={styles.translationText}>{item.wordTranslation}</Text>
      </View>
      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => deleteCard(deck.id, item.id)}
      >
        <Trash2 size={20} color="#F56565" />
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen 
        options={{ 
          title: deck.title,
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <TouchableOpacity onPress={handleExportDeck}>
                <ShareIcon size={24} color="#4A5568" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDeleteDeck}>
                <Trash2 size={24} color="#F56565" />
              </TouchableOpacity>
            </View>
          ),
        }} 
      />

      <View style={styles.addCardSection}>
        <Text style={styles.sectionTitle}>Lisa uus sõna</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { flex: 0.3, textAlign: 'center' }]}
            placeholder="🐶"
            placeholderTextColor="#A0AEC0"
            value={emoji}
            onChangeText={setEmoji}
            maxLength={2} // Roughly 1 emoji
          />
          <TextInput
            style={styles.input}
            placeholder="Sõna emakeeles"
            placeholderTextColor="#A0AEC0"
            value={nativeWord}
            onChangeText={setNativeWord}
          />
          <TextInput
            style={styles.input}
            placeholder={`Tõlge (${deck.language})`}
            placeholderTextColor="#A0AEC0"
            value={translation}
            onChangeText={setTranslation}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddCard}>
            <Plus color="#FFF" size={24} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={deck.cards}
        keyExtractor={item => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Selles pakis pole veel sõnu.</Text>
            <Text style={styles.emptyStateSubtext}>Lisa oma esimene sõna ülaltoodud vormist!</Text>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addCardSection: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#EDF2F7',
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
    color: '#2D3748',
  },
  addButton: {
    backgroundColor: '#4299E1',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  cardItem: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  cardTexts: {
    flex: 1,
  },
  nativeText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2D3748',
    marginBottom: 4,
  },
  translationText: {
    fontSize: 14,
    color: '#718096',
  },
  deleteButton: {
    padding: 8,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#4A5568',
    fontWeight: '500',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#A0AEC0',
    marginTop: 8,
  },
});
