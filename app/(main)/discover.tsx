import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Stack } from 'expo-router';
import { Download, Compass } from 'lucide-react-native';
import { useLingoStore } from '../../store/useLingoStore';
import { PREBUILT_DECKS, PrebuiltDeck } from '../../data/prebuiltDecks';

export default function DiscoverDecks() {
  const addDeck = useLingoStore((state) => state.addDeck);

  const handleDownload = (preset: PrebuiltDeck) => {
    addDeck({
      title: preset.title,
      language: preset.language,
      cards: preset.cards,
    });

    Alert.alert(
      'Pakk Lisatud!',
      `Pakk "${preset.title}" on nüüd sinu avalehel ootamas.`,
      [{ text: 'Väga hea' }]
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Avasta pakke',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Compass size={48} color="#4299E1" />
          <Text style={styles.title}>Valmispakid</Text>
          <Text style={styles.subtitle}>
            Lisa endale ühe nupuvajutusega põnevaid uusi sõnapakke, mis on professionaalselt ette
            valmistatud!
          </Text>
        </View>

        {PREBUILT_DECKS.map((pl) => (
          <View key={pl.id} style={styles.deckCard}>
            <View style={styles.deckInfo}>
              <Text style={styles.deckIcon}>{pl.icon}</Text>
              <View style={styles.deckDetails}>
                <Text style={styles.deckTitle}>{pl.title}</Text>
                <Text style={styles.deckLanguage}>
                  Keel: {pl.language} • {pl.cards.length} sõna
                </Text>
                <Text style={styles.deckDescription}>{pl.description}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.downloadBtn}
              onPress={() => handleDownload(pl)}
              accessibilityRole="button"
              accessibilityLabel={`Laadi pakk ${pl.title}`}
            >
              <Download color="#FFF" size={20} />
              <Text style={styles.downloadBtnText}>Laadi</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  scrollContent: { padding: 24, paddingBottom: 64 },
  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2D3748', marginTop: 16 },
  subtitle: { fontSize: 16, color: '#718096', textAlign: 'center', marginTop: 8 },
  deckCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deckInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 16,
  },
  deckIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  deckDetails: {
    flex: 1,
  },
  deckTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3748',
  },
  deckLanguage: {
    fontSize: 14,
    color: '#4299E1',
    fontWeight: '600',
    marginTop: 4,
  },
  deckDescription: {
    fontSize: 14,
    color: '#718096',
    marginTop: 4,
  },
  downloadBtn: {
    backgroundColor: '#48BB78',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
});
