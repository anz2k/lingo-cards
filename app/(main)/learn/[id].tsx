import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { X } from 'lucide-react-native';
import { useLingoStore, getDueCards } from '../../../store/useLingoStore';
import { resolveLanguageLocale } from '../../../constants/languages';
import { shuffleArray } from '../../../utils/id';
import { speakWord } from '../../../utils/speech';
import { LearnSettingsView } from '../../../features/learn/LearnSettingsView';
import {
  FeedbackFooter,
  FlashcardMode,
  MatchingMode,
  MultipleChoiceMode,
  SpeechMode,
  TextInputMode,
} from '../../../features/learn/GameModeViews';
import { createLearnStyles } from '../../../features/learn/styles';
import { useAppTheme } from '../../../hooks/useAppTheme';
import {
  Direction,
  FeedbackState,
  GameMode,
  Goal,
  MATCHING_CHUNK_SIZE,
  normalizeForComparison,
  StudyCard,
  StudyDeck,
} from '../../../features/learn/types';

export default function LearnDeck() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const decks = useLingoStore((state) => state.decks);
  const profile = useLingoStore((state) => state.profile);
  const recordAnswer = useLingoStore((state) => state.recordAnswer);
  const completeStudySession = useLingoStore((state) => state.completeStudySession);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createLearnStyles(colors), [colors]);

  const deck: StudyDeck | undefined = useMemo(() => {
    if (id === 'review') {
      return {
        id: 'review',
        title: 'Päevane Kordamine 🧠',
        language: 'Segamini',
        cards: getDueCards(decks),
      };
    }
    return decks.find((d) => d.id === id);
  }, [decks, id]);

  // Settings state
  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<GameMode>('simple');
  const [goal, setGoal] = useState<Goal>('once');
  const [direction, setDirection] = useState<Direction>('native_to_target');

  // Game state
  const [cardQueue, setCardQueue] = useState<StudyCard[]>([]);
  const [sessionPool, setSessionPool] = useState<StudyCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0 });
  const sessionStatsRef = useRef({ correct: 0, wrong: 0 });

  // Feedback & interaction state
  const [feedback, setFeedback] = useState<FeedbackState>('none');
  const [attempts, setAttempts] = useState(0);
  const [hintText, setHintText] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Matching game state
  const [matchingGroupIndex, setMatchingGroupIndex] = useState(0);
  const [leftColumn, setLeftColumn] = useState<StudyCard[]>([]);
  const [rightColumn, setRightColumn] = useState<StudyCard[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [wrongMatch, setWrongMatch] = useState(false);

  // Speech game state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');

  const currentCard = cardQueue[currentIndex];
  const deckId = deck?.id;

  const updateSessionStats = useCallback((correctDelta: number, wrongDelta: number) => {
    const next = {
      correct: sessionStatsRef.current.correct + correctDelta,
      wrong: sessionStatsRef.current.wrong + wrongDelta,
    };
    sessionStatsRef.current = next;
    setSessionStats(next);
    return next;
  }, []);

  const finishStudySession = useCallback(
    (finalCorrect: number, finalWrong: number) => {
      const { unlockedBadges } = completeStudySession(deckId);

      let alertMsg = `Oled paki läbi õppinud!\n\n✅ Õiged: ${finalCorrect}\n❌ Valed: ${finalWrong}`;
      if (unlockedBadges.length > 0) {
        alertMsg += '\n\n🎉 UUS MÄRK LAHTI LUKUSTATUD! 🏆';
      }

      Alert.alert('Tubli!', alertMsg, [{ text: 'Lõpeta', onPress: () => router.back() }]);
    },
    [completeStudySession, deckId, router]
  );

  const handleProcessAnswer = useCallback(
    (isCorrect: boolean) => {
      const activeCard = cardQueue[currentIndex];
      if (!activeCard || !deckId) return;

      updateSessionStats(isCorrect ? 1 : 0, isCorrect ? 0 : 1);
      setFeedback(isCorrect ? 'correct' : 'incorrect');

      const targetDeckId = id === 'review' ? activeCard.deckId : deckId;
      if (targetDeckId) {
        recordAnswer(targetDeckId, activeCard.id, isCorrect);
      }
    },
    [cardQueue, currentIndex, deckId, id, recordAnswer, updateSessionStats]
  );

  const advanceToNextCard = useCallback(
    (wasCorrect: boolean, statsOverride?: { correct: number; wrong: number }) => {
      const activeCard = cardQueue[currentIndex];
      const nextQueue = [...cardQueue];

      if (goal === 'correct_1' && !wasCorrect && activeCard) {
        nextQueue.push(activeCard);
      }

      setCardQueue(nextQueue);

      if (currentIndex + 1 < nextQueue.length) {
        setCurrentIndex(currentIndex + 1);
        setFeedback('none');
        setAttempts(0);
        setHintText('');
        setFlipped(false);
        setTextInput('');
        setSpokenText('');
        setSelectedOption(null);
      } else {
        const finalStats = statsOverride ?? sessionStatsRef.current;
        finishStudySession(finalStats.correct, finalStats.wrong);
      }
    },
    [cardQueue, currentIndex, finishStudySession, goal]
  );

  const handleNext = useCallback(() => {
    advanceToNextCard(feedback === 'correct');
  }, [advanceToNextCard, feedback]);

  const handleSimpleAnswer = useCallback(
    (isCorrect: boolean) => {
      const activeCard = cardQueue[currentIndex];
      if (!activeCard || !deckId) return;

      const nextStats = updateSessionStats(isCorrect ? 1 : 0, isCorrect ? 0 : 1);
      const targetDeckId = id === 'review' ? activeCard.deckId : deckId;
      if (targetDeckId) {
        recordAnswer(targetDeckId, activeCard.id, isCorrect);
      }

      advanceToNextCard(isCorrect, nextStats);
    },
    [advanceToNextCard, cardQueue, currentIndex, deckId, id, recordAnswer, updateSessionStats]
  );

  const multipleChoiceOptions = useMemo(() => {
    if (!isPlaying || mode !== 'multiple_choice' || !currentCard) return [];

    const getAnswer = (c: StudyCard) =>
      direction === 'native_to_target' ? c.wordTranslation : c.wordNative;

    const otherCards = sessionPool.filter((c) => c.id !== currentCard.id);
    const wrongAnswers = shuffleArray(otherCards).slice(0, 2);

    return shuffleArray([currentCard, ...wrongAnswers].map(getAnswer));
  }, [currentCard, direction, isPlaying, mode, sessionPool]);

  useEffect(() => {
    if (!selectedLeft || !selectedRight) return;

    if (selectedLeft === selectedRight) {
      setMatchedIds((prev) => [...prev, selectedLeft]);
      setSelectedLeft(null);
      setSelectedRight(null);

      updateSessionStats(1, 0);
      const matchedCard = cardQueue.find((c) => c.id === selectedLeft);
      const targetDeckId = id === 'review' ? matchedCard?.deckId : deckId;
      if (targetDeckId) {
        recordAnswer(targetDeckId, selectedLeft, true);
      }
      return;
    }

    setWrongMatch(true);
    updateSessionStats(0, 1);
    const timer = setTimeout(() => {
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongMatch(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [cardQueue, deckId, id, recordAnswer, selectedLeft, selectedRight, updateSessionStats]);

  useEffect(() => {
    if (
      mode !== 'matching' ||
      matchedIds.length === 0 ||
      leftColumn.length === 0 ||
      matchedIds.length !== leftColumn.length
    ) {
      return;
    }

    const nextIndex = matchingGroupIndex + MATCHING_CHUNK_SIZE;
    const timer = setTimeout(() => {
      if (nextIndex < cardQueue.length) {
        const chunk = cardQueue.slice(nextIndex, nextIndex + MATCHING_CHUNK_SIZE);
        setLeftColumn(shuffleArray(chunk));
        setRightColumn(shuffleArray(chunk));
        setMatchingGroupIndex(nextIndex);
        setMatchedIds([]);
        setCurrentIndex(nextIndex);
      } else {
        finishStudySession(sessionStatsRef.current.correct, sessionStatsRef.current.wrong);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [cardQueue, finishStudySession, leftColumn.length, matchedIds.length, matchingGroupIndex, mode]);

  useSpeechRecognitionEvent('result', (event) => {
    if (!isPlaying || mode !== 'speech' || feedback !== 'none') return;

    const transcript = event.results[0]?.transcript ?? '';
    setSpokenText(transcript);

    if (!event.isFinal || !transcript || !currentCard) return;

    setIsRecording(false);
    const targetWord =
      direction === 'native_to_target' ? currentCard.wordTranslation : currentCard.wordNative;
    const cleanTarget = normalizeForComparison(targetWord);
    const cleanRecognized = normalizeForComparison(transcript);

    const isMatch =
      cleanTarget.length > 0 &&
      cleanRecognized.length > 0 &&
      (cleanRecognized.includes(cleanTarget) || cleanTarget.includes(cleanRecognized));

    handleProcessAnswer(isMatch);
  });

  useSpeechRecognitionEvent('end', () => {
    setIsRecording(false);
  });

  useSpeechRecognitionEvent('error', () => {
    setIsRecording(false);
  });

  useEffect(() => {
    return () => {
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch {
        // Ignore cleanup errors if recognition is not active
      }
    };
  }, []);

  if (!deck) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={{ color: colors.textPrimary }}>Pakki ei leitud</Text>
      </SafeAreaView>
    );
  }

  const startLearning = () => {
    if (deck.cards.length === 0) {
      Alert.alert('Viga', 'Selles pakis pole sõnu, mida õppida.');
      return;
    }

    const shuffled = shuffleArray(deck.cards);
    sessionStatsRef.current = { correct: 0, wrong: 0 };
    setSessionPool(deck.cards);
    setCardQueue(shuffled);
    setCurrentIndex(0);
    setSessionStats({ correct: 0, wrong: 0 });
    setFeedback('none');
    setAttempts(0);
    setHintText('');
    setFlipped(false);
    setTextInput('');
    setSpokenText('');
    setSelectedOption(null);
    setIsRecording(false);
    setIsPlaying(true);

    if (mode === 'matching') {
      const chunk = shuffled.slice(0, MATCHING_CHUNK_SIZE);
      setLeftColumn(shuffleArray(chunk));
      setRightColumn(shuffleArray(chunk));
      setMatchingGroupIndex(0);
      setMatchedIds([]);
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongMatch(false);
    }
  };

  if (!isPlaying) {
    return (
      <LearnSettingsView
        mode={mode}
        goal={goal}
        direction={direction}
        nativeLanguage={profile?.nativeLanguage || 'Emakeel'}
        deckLanguage={deck.language}
        onSelectMode={setMode}
        onSelectGoal={setGoal}
        onSelectDirection={setDirection}
        onStart={startLearning}
        onBack={() => router.back()}
      />
    );
  }

  if (!currentCard && mode !== 'matching') return null;

  const currentQuestion = currentCard
    ? direction === 'native_to_target'
      ? currentCard.wordNative
      : currentCard.wordTranslation
    : '';
  const currentAnswer = currentCard
    ? direction === 'native_to_target'
      ? currentCard.wordTranslation
      : currentCard.wordNative
    : '';
  const targetDeckLanguage = id === 'review' ? currentCard?.language : deck.language;
  const questionLabel =
    direction === 'native_to_target'
      ? `Kuidas on ${targetDeckLanguage ?? ''} keeles?`
      : `Kuidas on ${profile?.nativeLanguage || 'emakeeles'}?`;

  const questionLang =
    direction === 'native_to_target' ? profile?.nativeLanguage || 'eesti' : targetDeckLanguage;
  const answerLang =
    direction === 'native_to_target' ? targetDeckLanguage : profile?.nativeLanguage || 'eesti';

  const handleSpeak = (text: string, langName?: string) => {
    void speakWord(text, langName);
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      ExpoSpeechRecognitionModule.stop();
      return;
    }

    setSpokenText('');
    setFeedback('none');
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Luba puudub',
          'Mikrofoni ja kõnetuvastuse luba on rääkimisrežiimi kasutamiseks vajalik.'
        );
        return;
      }

      const recogCode = resolveLanguageLocale(answerLang) ?? 'en-US';
      setIsRecording(true);
      ExpoSpeechRecognitionModule.start({
        lang: recogCode,
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
      });
    } catch {
      Alert.alert('Viga tuvastusel', 'Kõnetuvastust ei õnnestunud selles seadmes käivitada.');
      setIsRecording(false);
    }
  };

  const handleSubmitTextInput = () => {
    Keyboard.dismiss();
    const isCorrect = textInput.trim().toLowerCase() === currentAnswer.trim().toLowerCase();

    if (isCorrect) {
      handleProcessAnswer(true);
      return;
    }

    if (attempts === 0 && currentAnswer.length > 0) {
      const masked = currentAnswer[0] + currentAnswer.substring(1).replace(/[^\s]/g, '_');
      setHintText(`Vihje: ${masked} (${currentAnswer.length} märki)`);
      setAttempts(1);
      setTextInput('');
    } else {
      handleProcessAnswer(false);
    }
  };

  const handleSelectMatching = (side: 'left' | 'right', cid: string) => {
    if (wrongMatch) return;
    if (side === 'left') {
      setSelectedLeft(selectedLeft === cid ? null : cid);
    } else {
      setSelectedRight(selectedRight === cid ? null : cid);
    }
  };

  return (
    <SafeAreaView style={styles.playContainer} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.gameHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Sulge õppimine"
          >
            <X color={colors.textPrimary} size={24} />
          </TouchableOpacity>
          <View style={styles.statsBar}>
            <Text style={styles.statCorrect}>✅ {sessionStats.correct}</Text>
            <Text style={styles.statWrong}>❌ {sessionStats.wrong}</Text>
          </View>
          <Text style={styles.progressText}>
            {mode === 'matching'
              ? `${Math.min(matchingGroupIndex + MATCHING_CHUNK_SIZE, cardQueue.length)} / ${cardQueue.length}`
              : `${currentIndex + 1} / ${cardQueue.length}`}
          </Text>
        </View>

        <View style={styles.gameContent}>
          {mode === 'simple' && currentCard && (
            <FlashcardMode
              card={currentCard}
              questionLabel={questionLabel}
              question={currentQuestion}
              answer={currentAnswer}
              flipped={flipped}
              onFlip={() => setFlipped(true)}
              onSpeakQuestion={() => handleSpeak(currentQuestion, questionLang)}
              onSpeakAnswer={() => handleSpeak(currentAnswer, answerLang)}
            />
          )}

          {mode === 'multiple_choice' && currentCard && (
            <MultipleChoiceMode
              card={currentCard}
              questionLabel={questionLabel}
              question={currentQuestion}
              answer={currentAnswer}
              options={multipleChoiceOptions}
              selectedOption={selectedOption}
              feedback={feedback}
              onSelect={(opt) => {
                setSelectedOption(opt);
                handleProcessAnswer(opt === currentAnswer);
              }}
              onSpeakQuestion={() => handleSpeak(currentQuestion, questionLang)}
            />
          )}

          {mode === 'text_input' && currentCard && (
            <TextInputMode
              card={currentCard}
              questionLabel={questionLabel}
              question={currentQuestion}
              value={textInput}
              hintText={hintText}
              feedback={feedback}
              onChangeText={setTextInput}
              onSubmit={handleSubmitTextInput}
              onNext={handleNext}
              onSpeakQuestion={() => handleSpeak(currentQuestion, questionLang)}
            />
          )}

          {mode === 'speech' && currentCard && (
            <SpeechMode
              card={currentCard}
              questionLabel={questionLabel}
              question={currentQuestion}
              isRecording={isRecording}
              spokenText={spokenText}
              feedback={feedback}
              onToggleRecording={handleToggleRecording}
              onSpeakQuestion={() => handleSpeak(currentQuestion, questionLang)}
            />
          )}

          {mode === 'matching' && (
            <MatchingMode
              leftColumn={leftColumn}
              rightColumn={rightColumn}
              matchedIds={matchedIds}
              selectedLeft={selectedLeft}
              selectedRight={selectedRight}
              wrongMatch={wrongMatch}
              direction={direction}
              onSelect={handleSelectMatching}
            />
          )}
        </View>

        <FeedbackFooter
          mode={mode}
          flipped={flipped}
          feedback={feedback}
          answer={currentAnswer}
          onSimpleAnswer={handleSimpleAnswer}
          onNext={handleNext}
          onSpeakAnswer={() => handleSpeak(currentAnswer, answerLang)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
