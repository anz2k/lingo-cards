import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Plus, Download, Play, Compass, BrainCircuit, Settings } from 'lucide-react-native';
import { useLingoStore, Deck, getDueCards } from '../../store/useLingoStore';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ThemeColors } from '../../constants/theme';

export default function Dashboard() {
  const router = useRouter();
  const decks = useLingoStore((state) => state.decks);
  const statistics = useLingoStore((state) => state.statistics);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const dueCardsCount = useMemo(() => getDueCards(decks).length, [decks]);

  const handleAddDeck = () => {
    router.push('/(main)/create-deck');
  };

  const handleImportDeck = () => {
    router.push('/(main)/import');
  };

  const handleDiscoverDecks = () => {
    router.push('/(main)/discover');
  };

  const renderDeck = ({ item }: { item: Deck }) => {
    const learnedCount = item.cards.filter((c) => c.progress > 0).length;
    const percent =
      item.cards.length > 0 ? Math.round((learnedCount / item.cards.length) * 100) : 0;

    let dateString = '';
    if (item.lastPlayedAt) {
      const d = new Date(item.lastPlayedAt);
      dateString = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()} ${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
    }

    return (
      <TouchableOpacity
        style={styles.deckCard}
        onPress={() => router.push(`/(main)/deck/${item.id}`)}
      >
        <View style={styles.deckHeader}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.deckTitle} numberOfLines={1}>
              {item.title}
            </Text>
            {dateString ? <Text style={styles.deckLastPlayed}>Viimati: {dateString}</Text> : null}
          </View>
          <Text style={styles.deckLanguage}>{item.language}</Text>
        </View>

        <View style={styles.deckFooter}>
          <View>
            <Text style={styles.deckCounts}>{item.cards.length} kaarti</Text>
            {item.cards.length > 0 && <Text style={styles.deckPercent}>🎯 Selge: {percent}%</Text>}
          </View>

          {item.cards.length > 0 && (
            <TouchableOpacity
              style={styles.playButton}
              onPress={() => router.push(`/(main)/learn/${item.id}`)}
            >
              <Play size={16} color="#FFF" />
              <Text style={styles.playButtonText}>Õpi</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Minu Pakid',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/(main)/settings')}
              accessibilityRole="button"
              accessibilityLabel="Seaded ja profiil"
              style={{ padding: 4 }}
            >
              <Settings size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{Math.floor(statistics.totalWordsLearned / 10) + 1}</Text>
          <Text style={styles.statLabel}>Tase</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>🔥 {statistics.streak || 0}</Text>
          <Text style={styles.statLabel}>Päeva</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>🏆 {statistics.badges?.length || 0}</Text>
          <Text style={styles.statLabel}>Märki</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Sinu kaardipakid</Text>

      {dueCardsCount > 0 && (
        <TouchableOpacity
          style={styles.reviewCard}
          onPress={() => router.push('/(main)/learn/review')}
        >
          <View style={styles.reviewContent}>
            <BrainCircuit size={32} color="#FFF" />
            <View>
              <Text style={styles.reviewTitle}>Päevane Kordamine 🧠</Text>
              <Text style={styles.reviewSubtitle}>
                Sinu isiklik kordamispakk! ({dueCardsCount} sõna)
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}

      <FlatList
        data={decks}
        keyExtractor={(item) => item.id}
        renderItem={renderDeck}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Sul pole veel ühtegi kaardipakki.</Text>
            <Text style={styles.emptyStateSubtext}>Loo uus või impordi sõpradelt!</Text>
          </View>
        }
      />

      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={[styles.fab, styles.fabExplore]}
          onPress={handleDiscoverDecks}
          accessibilityRole="button"
          accessibilityLabel="Avasta valmispakke"
        >
          <Compass color="#FFF" size={24} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.fab, styles.fabSecondary]}
          onPress={handleImportDeck}
          accessibilityRole="button"
          accessibilityLabel="Impordi kaardipakk"
        >
          <Download color="#FFF" size={24} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.fab}
          onPress={handleAddDeck}
          accessibilityRole="button"
          accessibilityLabel="Loo uus kaardipakk"
        >
          <Plus color="#FFF" size={24} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    statsContainer: {
      flexDirection: 'row',
      padding: 16,
      gap: 16,
    },
    statBox: {
      flex: 1,
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: 16,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    statNumber: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.primary,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      color: colors.textMuted,
      fontWeight: '500',
      textTransform: 'uppercase',
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.textPrimary,
      marginHorizontal: 16,
      marginTop: 8,
      marginBottom: 16,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 100,
    },
    reviewCard: {
      backgroundColor: colors.purpleDark,
      marginHorizontal: 16,
      marginBottom: 16,
      padding: 16,
      borderRadius: 16,
      shadowColor: colors.purpleDark,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    reviewContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    reviewTitle: {
      color: '#FFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    reviewSubtitle: {
      color: colors.purpleSoftText,
      fontSize: 14,
      marginTop: 2,
    },
    deckCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    deckHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    deckTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    deckLanguage: {
      fontSize: 12,
      color: colors.warningText,
      backgroundColor: colors.warningSoft,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      fontWeight: '600',
      overflow: 'hidden',
    },
    deckLastPlayed: {
      fontSize: 11,
      color: colors.textMuted,
      marginTop: 4,
    },
    deckPercent: {
      fontSize: 12,
      color: colors.success,
      fontWeight: '600',
      marginTop: 4,
    },
    deckFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
    },
    deckCounts: {
      color: colors.textMuted,
      fontSize: 14,
    },
    playButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.success,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 12,
      gap: 6,
    },
    playButtonText: {
      color: '#FFF',
      fontWeight: 'bold',
    },
    emptyState: {
      padding: 32,
      alignItems: 'center',
    },
    emptyStateText: {
      fontSize: 16,
      color: colors.textSecondary,
      fontWeight: '600',
    },
    emptyStateSubtext: {
      fontSize: 14,
      color: colors.textMuted,
      marginTop: 8,
    },
    fabContainer: {
      position: 'absolute',
      bottom: 24,
      right: 24,
      flexDirection: 'row',
      gap: 12,
    },
    fab: {
      backgroundColor: colors.primary,
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    fabSecondary: {
      backgroundColor: colors.purple,
      shadowColor: colors.purple,
    },
    fabExplore: {
      backgroundColor: colors.orange,
      shadowColor: colors.orange,
    },
  });
