import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useLingoStore, Deck, getDueCards } from '../../store/useLingoStore';
import { Plus, Download, Play, Compass, BrainCircuit } from 'lucide-react-native';

export default function Dashboard() {
  const router = useRouter();
  const decks = useLingoStore((state) => state.decks);
  const statistics = useLingoStore((state) => state.statistics);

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
    const learnedCount = item.cards.filter(c => c.progress > 0).length;
    const percent = item.cards.length > 0 ? Math.round((learnedCount / item.cards.length) * 100) : 0;
    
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
            <Text style={styles.deckTitle} numberOfLines={1}>{item.title}</Text>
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
          onPress={() => router.push(`/(main)/learn/review`)}
        >
          <View style={styles.reviewContent}>
            <BrainCircuit size={32} color="#FFF" />
            <View>
              <Text style={styles.reviewTitle}>Päevane Kordamine 🧠</Text>
              <Text style={styles.reviewSubtitle}>Sinu isiklik kordamispakk! ({dueCardsCount} sõna)</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFF',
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
    color: '#4299E1',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3748',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Make room for FAB
  },
  reviewCard: {
    backgroundColor: '#6B46C1', // deep satisfying purple
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#6B46C1',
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
    color: '#E9D8FD',
    fontSize: 14,
    marginTop: 2,
  },
  deckCard: {
    backgroundColor: '#FFF',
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
    color: '#2D3748',
  },
  deckLanguage: {
    fontSize: 12,
    color: '#ECC94B', // Playful yellow/gold
    backgroundColor: '#FEFCBF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    fontWeight: '600',
    overflow: 'hidden',
  },
  deckLastPlayed: {
    fontSize: 11,
    color: '#A0AEC0',
    marginTop: 4,
  },
  deckPercent: {
    fontSize: 12,
    color: '#48BB78',
    fontWeight: '600',
    marginTop: 4,
  },
  deckFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 12,
  },
  deckCounts: {
    color: '#718096',
    fontSize: 14,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#48BB78', // Green for action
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
    color: '#4A5568',
    fontWeight: '600',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#A0AEC0',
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
    backgroundColor: '#4299E1',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4299E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  fabSecondary: {
    backgroundColor: '#9F7AEA', // Purple for import
    shadowColor: '#9F7AEA',
  },
  fabExplore: {
    backgroundColor: '#ED8936', // Orange for discovery
    shadowColor: '#ED8936',
  }
});
