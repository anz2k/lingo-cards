import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { createLearnStyles } from './styles';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { Direction, GameMode, Goal } from './types';

interface LearnSettingsViewProps {
  mode: GameMode;
  goal: Goal;
  direction: Direction;
  nativeLanguage: string;
  deckLanguage: string;
  onSelectMode: (mode: GameMode) => void;
  onSelectGoal: (goal: Goal) => void;
  onSelectDirection: (direction: Direction) => void;
  onStart: () => void;
  onBack: () => void;
}

const MODE_OPTIONS: { value: GameMode; title: string; desc: string }[] = [
  { value: 'simple', title: 'Mälukaardid', desc: 'Pööra kaarti ja hinda ise, kas teadsid.' },
  { value: 'multiple_choice', title: 'Valikvastused', desc: 'Vali 3 variandi seast õige.' },
  { value: 'text_input', title: 'Kirjutamine', desc: 'Trüki vastus ise sisse.' },
  { value: 'matching', title: 'Ühendamine', desc: 'Vajuta kokku õiged paarid.' },
  {
    value: 'speech',
    title: 'Rääkimine (Mikrofon)',
    desc: 'Harjuta hääldust, öeldes vastuse telefoni.',
  },
];

export function LearnSettingsView({
  mode,
  goal,
  direction,
  nativeLanguage,
  deckLanguage,
  onSelectMode,
  onSelectGoal,
  onSelectDirection,
  onStart,
  onBack,
}: LearnSettingsViewProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createLearnStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Tagasi"
        >
          <ArrowLeft color={colors.textPrimary} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Õppimise seaded</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.settingsContent}>
        <Text style={styles.sectionTitle}>Kuidas sa soovid õppida?</Text>
        {MODE_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.optionCard, mode === opt.value && styles.optionCardActive]}
            onPress={() => onSelectMode(opt.value)}
          >
            <Text style={styles.optionTitle}>{opt.title}</Text>
            <Text style={styles.optionDesc}>{opt.desc}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Millal on sõna selge?</Text>
        <TouchableOpacity
          style={[styles.optionCard, goal === 'once' && styles.optionCardActive]}
          onPress={() => onSelectGoal('once')}
        >
          <Text style={styles.optionTitle}>Küsi korra (läbimäng)</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.optionCard, goal === 'correct_1' && styles.optionCardActive]}
          onPress={() => onSelectGoal('correct_1')}
        >
          <Text style={styles.optionTitle}>Kuni 1 kord õige vastus</Text>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Mis suunas õpime?</Text>
        <TouchableOpacity
          style={[styles.optionCard, direction === 'native_to_target' && styles.optionCardActive]}
          onPress={() => onSelectDirection('native_to_target')}
        >
          <Text style={styles.optionTitle}>
            {nativeLanguage} {'->'} {deckLanguage}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.optionCard, direction === 'target_to_native' && styles.optionCardActive]}
          onPress={() => onSelectDirection('target_to_native')}
        >
          <Text style={styles.optionTitle}>
            {deckLanguage} {'->'} {nativeLanguage}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.playButton} onPress={onStart}>
          <Text style={styles.playButtonText}>Alusta mängu</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
