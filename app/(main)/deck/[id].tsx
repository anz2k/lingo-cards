import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Share,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Trash2, Plus, Share as ShareIcon, Pencil } from 'lucide-react-native';
import { useLingoStore, Card } from '../../../store/useLingoStore';
import { serializeDeckForExport } from '../../../utils/deckSerialization';
import { useAppTheme } from '../../../hooks/useAppTheme';
import type { ThemeColors } from '../../../constants/theme';

export default function DeckDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const decks = useLingoStore((state) => state.decks);
  const addCard = useLingoStore((state) => state.addCard);
  const updateCard = useLingoStore((state) => state.updateCard);
  const deleteCard = useLingoStore((state) => state.deleteCard);
  const deleteDeck = useLingoStore((state) => state.deleteDeck);

  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const deck = decks.find((d) => d.id === id);

  const [nativeWord, setNativeWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [emoji, setEmoji] = useState('');

  // Edit modal state
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [editNative, setEditNative] = useState('');
  const [editTranslation, setEditTranslation] = useState('');
  const [editEmoji, setEditEmoji] = useState('');

  if (!deck) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.textPrimary }}>Pakki ei leitud!</Text>
      </View>
    );
  }

  const handleAddCard = () => {
    if (!nativeWord.trim() || !translation.trim()) {
      Alert.alert('Viga', 'Mõlemad väljad (emakeel ja tõlge) peavad olema täidetud!');
      return;
    }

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

  const openEditModal = (card: Card) => {
    setEditingCard(card);
    setEditNative(card.wordNative);
    setEditTranslation(card.wordTranslation);
    setEditEmoji(card.emoji ?? '');
  };

  const handleSaveEdit = () => {
    if (!editingCard) return;
    if (!editNative.trim() || !editTranslation.trim()) {
      Alert.alert('Viga', 'Mõlemad väljad (emakeel ja tõlge) peavad olema täidetud!');
      return;
    }

    updateCard(deck.id, editingCard.id, {
      wordNative: editNative.trim(),
      wordTranslation: editTranslation.trim(),
      emoji: editEmoji.trim() || undefined,
    });

    setEditingCard(null);
  };

  const handleDeleteDeck = () => {
    Alert.alert('Kustuta pakk', 'Oled sa kindel, et soovid selle paki kustutada?', [
      { text: 'Tühista', style: 'cancel' },
      {
        text: 'Kustuta',
        style: 'destructive',
        onPress: () => {
          deleteDeck(deck.id);
          router.back();
        },
      },
    ]);
  };

  const handleExportDeck = async () => {
    try {
      const exportData = serializeDeckForExport(deck);
      await Share.share({
        message: exportData,
        title: `LingoCards: ${deck.title}`,
      });
    } catch {
      Alert.alert('Viga', 'Paki eksportimine ebaõnnestus.');
    }
  };

  const renderCard = ({ item }: { item: Card }) => (
    <View style={styles.cardItem}>
      {item.emoji ? <Text style={styles.cardEmoji}>{item.emoji}</Text> : null}
      <View style={styles.cardTexts}>
        <Text style={styles.nativeText}>{item.wordNative}</Text>
        <Text style={styles.translationText}>{item.wordTranslation}</Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => openEditModal(item)}
          accessibilityRole="button"
          accessibilityLabel={`Muuda sõna ${item.wordNative}`}
        >
          <Pencil size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => deleteCard(deck.id, item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Kustuta sõna ${item.wordNative}`}
        >
          <Trash2 size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{
          title: deck.title,
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <TouchableOpacity
                onPress={handleExportDeck}
                accessibilityRole="button"
                accessibilityLabel="Jaga pakki"
              >
                <ShareIcon size={24} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDeleteDeck}
                accessibilityRole="button"
                accessibilityLabel="Kustuta pakk"
              >
                <Trash2 size={24} color={colors.danger} />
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
            placeholderTextColor={colors.textMuted}
            value={emoji}
            onChangeText={setEmoji}
            maxLength={16}
          />
          <TextInput
            style={styles.input}
            placeholder="Sõna emakeeles"
            placeholderTextColor={colors.textMuted}
            value={nativeWord}
            onChangeText={setNativeWord}
          />
          <TextInput
            style={styles.input}
            placeholder={`Tõlge (${deck.language})`}
            placeholderTextColor={colors.textMuted}
            value={translation}
            onChangeText={setTranslation}
          />
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddCard}
            accessibilityRole="button"
            accessibilityLabel="Lisa uus sõna"
          >
            <Plus color="#FFF" size={24} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={deck.cards}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Selles pakis pole veel sõnu.</Text>
            <Text style={styles.emptyStateSubtext}>
              Lisa oma esimene sõna ülaltoodud vormist!
            </Text>
          </View>
        }
      />

      <Modal
        visible={editingCard !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEditingCard(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Muuda kaarti</Text>

            <Text style={styles.modalLabel}>Emoji (valikuline)</Text>
            <TextInput
              style={styles.modalInput}
              value={editEmoji}
              onChangeText={setEditEmoji}
              placeholder="🐶"
              placeholderTextColor={colors.textMuted}
              maxLength={16}
            />

            <Text style={styles.modalLabel}>Sõna emakeeles</Text>
            <TextInput
              style={styles.modalInput}
              value={editNative}
              onChangeText={setEditNative}
              placeholder="Sõna emakeeles"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.modalLabel}>Tõlge ({deck.language})</Text>
            <TextInput
              style={styles.modalInput}
              value={editTranslation}
              onChangeText={setEditTranslation}
              placeholder="Tõlge"
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setEditingCard(null)}
              >
                <Text style={styles.modalCancelText}>Tühista</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalSaveButton]}
                onPress={handleSaveEdit}
              >
                <Text style={styles.modalSaveText}>Salvesta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.background,
    },
    addCardSection: {
      backgroundColor: colors.surface,
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 12,
    },
    inputRow: {
      flexDirection: 'row',
      gap: 8,
      alignItems: 'center',
    },
    input: {
      flex: 1,
      backgroundColor: colors.inputBackground,
      padding: 12,
      borderRadius: 8,
      fontSize: 14,
      color: colors.textPrimary,
    },
    addButton: {
      backgroundColor: colors.primary,
      padding: 12,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContent: {
      padding: 16,
    },
    cardItem: {
      backgroundColor: colors.surface,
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
      color: colors.textPrimary,
      marginBottom: 4,
    },
    translationText: {
      fontSize: 14,
      color: colors.textMuted,
    },
    cardActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    iconButton: {
      padding: 8,
    },
    emptyState: {
      padding: 32,
      alignItems: 'center',
    },
    emptyStateText: {
      fontSize: 16,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    emptyStateSubtext: {
      fontSize: 14,
      color: colors.textMuted,
      marginTop: 8,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      padding: 24,
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 20,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.textPrimary,
      marginBottom: 16,
    },
    modalLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 6,
    },
    modalInput: {
      backgroundColor: colors.inputBackground,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: colors.textPrimary,
      marginBottom: 14,
    },
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 8,
    },
    modalButton: {
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 10,
    },
    modalCancelButton: {
      backgroundColor: colors.inputBackground,
    },
    modalCancelText: {
      color: colors.textSecondary,
      fontWeight: '600',
      fontSize: 15,
    },
    modalSaveButton: {
      backgroundColor: colors.primary,
    },
    modalSaveText: {
      color: '#FFF',
      fontWeight: 'bold',
      fontSize: 15,
    },
  });
