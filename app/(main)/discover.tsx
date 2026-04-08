import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useLingoStore } from '../../store/useLingoStore';
import { Download, Compass } from 'lucide-react-native';

const PREBUILT_DECKS = [
  {
    id: 'deck_animals_en',
    title: 'Loomad (Animals)',
    language: 'inglise',
    description: '10 põhilist looma, mis peaks selge olema.',
    icon: '🐶',
    cards: [
      { id: '1', wordNative: 'koer', wordTranslation: 'dog', progress: 0, emoji: '🐶' },
      { id: '2', wordNative: 'kass', wordTranslation: 'cat', progress: 0, emoji: '🐱' },
      { id: '3', wordNative: 'hiir', wordTranslation: 'mouse', progress: 0, emoji: '🐭' },
      { id: '4', wordNative: 'lind', wordTranslation: 'bird', progress: 0, emoji: '🐦' },
      { id: '5', wordNative: 'kala', wordTranslation: 'fish', progress: 0, emoji: '🐟' },
      { id: '6', wordNative: 'hobune', wordTranslation: 'horse', progress: 0, emoji: '🐴' },
      { id: '7', wordNative: 'lammas', wordTranslation: 'sheep', progress: 0, emoji: '🐑' },
      { id: '8', wordNative: 'lehm', wordTranslation: 'cow', progress: 0, emoji: '🐮' },
      { id: '9', wordNative: 'siga', wordTranslation: 'pig', progress: 0, emoji: '🐷' },
      { id: '10', wordNative: 'elevant', wordTranslation: 'elephant', progress: 0, emoji: '🐘' },
    ]
  },
  {
    id: 'deck_colors_es',
    title: 'Värvid (Colores)',
    language: 'hispaania',
    description: 'Maailm on värviline! Õpi need selgeks.',
    icon: '🎨',
    cards: [
      { id: '1', wordNative: 'punane', wordTranslation: 'rojo', progress: 0, emoji: '🔴' },
      { id: '2', wordNative: 'sinine', wordTranslation: 'azul', progress: 0, emoji: '🔵' },
      { id: '3', wordNative: 'kollane', wordTranslation: 'amarillo', progress: 0, emoji: '🟡' },
      { id: '4', wordNative: 'roheline', wordTranslation: 'verde', progress: 0, emoji: '🟢' },
      { id: '5', wordNative: 'must', wordTranslation: 'negro', progress: 0, emoji: '⚫' },
      { id: '6', wordNative: 'valge', wordTranslation: 'blanco', progress: 0, emoji: '⚪' },
      { id: '7', wordNative: 'pruun', wordTranslation: 'marrón', progress: 0, emoji: '🟤' },
    ]
  },
  {
    id: 'deck_food_de',
    title: 'Toit (Essen)',
    language: 'saksa',
    description: 'Et kõht poleks tühi ja oskaks küsida.',
    icon: '🍔',
    cards: [
      { id: '1', wordNative: 'vesi', wordTranslation: 'Wasser', progress: 0, emoji: '💧' },
      { id: '2', wordNative: 'leib', wordTranslation: 'Brot', progress: 0, emoji: '🍞' },
      { id: '3', wordNative: 'õun', wordTranslation: 'Apfel', progress: 0, emoji: '🍎' },
      { id: '4', wordNative: 'juust', wordTranslation: 'Käse', progress: 0, emoji: '🧀' },
      { id: '5', wordNative: 'piim', wordTranslation: 'Milch', progress: 0, emoji: '🥛' },
      { id: '6', wordNative: 'muna', wordTranslation: 'Ei', progress: 0, emoji: '🥚' },
    ]
  },
  {
    id: 'deck_family_fr',
    title: 'Perekond (Famille)',
    language: 'prantsuse',
    description: 'Perekonnaliikmed prantsusepäraselt.',
    icon: '👨‍👩‍👧',
    cards: [
      { id: '1', wordNative: 'ema', wordTranslation: 'mère', progress: 0, emoji: '👩' },
      { id: '2', wordNative: 'isa', wordTranslation: 'père', progress: 0, emoji: '👨' },
      { id: '3', wordNative: 'vend', wordTranslation: 'frère', progress: 0, emoji: '👦' },
      { id: '4', wordNative: 'õde', wordTranslation: 'sœur', progress: 0, emoji: '👧' },
      { id: '5', wordNative: 'vanaema', wordTranslation: 'grand-mère', progress: 0, emoji: '👵' },
      { id: '6', wordNative: 'vanaisa', wordTranslation: 'grand-père', progress: 0, emoji: '👴' },
    ]
  }
];

export default function DiscoverDecks() {
  const router = useRouter();
  const { addDeck } = useLingoStore();

  const handleDownload = (preset: typeof PREBUILT_DECKS[0]) => {
    // Generate fresh Unique IDs for cards so they don't crash
    const freshCards = preset.cards.map(c => ({
      ...c,
      id: Math.random().toString(36).substring(7)
    }));

    addDeck({
      title: preset.title,
      language: preset.language,
      cards: freshCards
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
            Lisa endale ühe nupuvajutusega põnevaid uusi sõnapakke, 
            mis on professionaalselt ette valmistatud!
          </Text>
        </View>

        {PREBUILT_DECKS.map((pl) => (
          <View key={pl.id} style={styles.deckCard}>
            <View style={styles.deckInfo}>
              <Text style={styles.deckIcon}>{pl.icon}</Text>
              <View style={styles.deckDetails}>
                <Text style={styles.deckTitle}>{pl.title}</Text>
                <Text style={styles.deckLanguage}>Keel: {pl.language} • {pl.cards.length} sõna</Text>
                <Text style={styles.deckDescription}>{pl.description}</Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.downloadBtn} 
              onPress={() => handleDownload(pl)}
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
    justifyContent: 'space-between'
  },
  deckInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 16
  },
  deckIcon: {
    fontSize: 40,
    marginRight: 16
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
    marginTop: 4
  }
});
