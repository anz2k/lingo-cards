import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform, Keyboard, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import Voice, { SpeechResultsEvent } from '@react-native-voice/voice';
import { useLingoStore, Card, getDueCards } from '../../../store/useLingoStore';
import { ArrowLeft, Check, X, Volume2, Mic, MicOff } from 'lucide-react-native';

type GameMode = 'simple' | 'multiple_choice' | 'text_input' | 'matching' | 'speech';
type Goal = 'once' | 'correct_1' | 'correct_3';
type Direction = 'native_to_target' | 'target_to_native';

export default function LearnDeck() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { decks, recordAnswer, profile } = useLingoStore();
  
  let deck = decks.find(d => d.id === id);
  if (id === 'review') {
    deck = {
      id: 'review',
      title: 'Päevane Kordamine 🧠',
      language: 'Segamini', // Language will be derived per card
      cards: getDueCards(decks),
    } as any;
  }

  // Settings state
  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<GameMode>('simple');
  const [goal, setGoal] = useState<Goal>('once');
  const [direction, setDirection] = useState<Direction>('native_to_target');

  // Game state
  const [cardQueue, setCardQueue] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0 });
  
  // Feedback state
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'incorrect'>('none');
  const [attempts, setAttempts] = useState(0);
  const [hintText, setHintText] = useState('');
  
  // Interactions
  const [flipped, setFlipped] = useState(false); // for simple mode
  const [textInput, setTextInput] = useState(''); // for text input mode
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Matching game state
  const [matchingGroupIndex, setMatchingGroupIndex] = useState(0);
  const [leftColumn, setLeftColumn] = useState<Card[]>([]);
  const [rightColumn, setRightColumn] = useState<Card[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [wrongMatch, setWrongMatch] = useState(false);

  // Speech game state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');

  const currentCard = cardQueue[currentIndex];

  if (!deck) {
    return <View style={styles.center}><Text>Pakki ei leitud</Text></View>;
  }

  const startLearning = () => {
    if (deck.cards.length === 0) {
      Alert.alert('Viga', 'Selles pakis pole sõnu, mida õppida.');
      return;
    }
    const shuffled = [...deck.cards].sort(() => Math.random() - 0.5);
    setCardQueue(shuffled);
    setCurrentIndex(0);
    setSessionStats({ correct: 0, wrong: 0 });
    setFeedback('none');
    setAttempts(0);
    setHintText('');
    setFlipped(false);
    setTextInput('');
    setIsPlaying(true);
    
    if (mode === 'matching') {
      const chunk = shuffled.slice(0, 5);
      setLeftColumn([...chunk].sort(() => Math.random() - 0.5));
      setRightColumn([...chunk].sort(() => Math.random() - 0.5));
      setMatchingGroupIndex(0);
      setMatchedIds([]);
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongMatch(false);
    }
  };

  const handleProcessAnswer = (isCorrect: boolean) => {
    setSessionStats(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      wrong: prev.wrong + (!isCorrect ? 1 : 0)
    }));
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    const cCard = cardQueue[currentIndex] as any;
    recordAnswer(id === 'review' ? cCard.deckId : deck!.id, cCard.id, isCorrect);
    // Note: If simple mode, handleNext is called immediately since they just evaluated themselves.
  };

  const handleNext = () => {
    const isCorrect = feedback === 'correct';
    const currentCard = cardQueue[currentIndex];

    // Goal logic: Should we keep asking this card?
    let newQueue = [...cardQueue];
    if ((goal === 'correct_1' || goal === 'correct_3') && !isCorrect) {
       newQueue.push(currentCard); // push to the end to ask again later
    }
    
    setCardQueue(newQueue);

    if (currentIndex + 1 < newQueue.length) {
      setCurrentIndex(currentIndex + 1);
      setFeedback('none');
      setAttempts(0);
      setHintText('');
      setFlipped(false);
      setTextInput('');
      setSpokenText('');
      setSelectedOption(null);
    } else {
      finishStudySession(sessionStats.correct + (isCorrect?1:0), sessionStats.wrong + (!isCorrect?1:0));
    }
  };

  const finishStudySession = (finalCorrect: number, finalWrong: number) => {
    const stats = useLingoStore.getState().statistics;
    const todayStr = new Date().toISOString().split('T')[0];
    
    let newStreak = stats.streak || 0;
    if (stats.lastStudiedDate !== todayStr) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (stats.lastStudiedDate === yesterdayStr) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
    }
    
    let newBadges = [...(stats.badges || [])];
    if (stats.gamesPlayed === 4 && !newBadges.includes("5_games")) newBadges.push("5_games");
    if (stats.totalWordsLearned >= 9 && !newBadges.includes("10_words")) newBadges.push("10_words");
    if (newStreak === 3 && !newBadges.includes("3_streak")) newBadges.push("3_streak");

    useLingoStore.getState().updateStatistics({ 
      gamesPlayed: stats.gamesPlayed + 1,
      streak: newStreak,
      lastStudiedDate: todayStr,
      badges: newBadges
    });
    if (id !== 'review') {
      useLingoStore.getState().updateDeck(deck!.id, { lastPlayedAt: Date.now() });
    }
    
    let alertMsg = `Oled paki läbi õppinud!\n\n✅ Õiged: ${finalCorrect}\n❌ Valed: ${finalWrong}`;
    if (newBadges.length > (stats.badges?.length || 0)) {
      alertMsg += '\n\n🎉 UUS MÄRK LAHTI LUKUSTATUD! 🏆';
    }

    Alert.alert('Tubli!', alertMsg, [
      { text: 'Lõpeta', onPress: () => router.back() }
    ]);
  };

  // MULTIPLE CHOICE LOGIC
  const multipleChoiceOptions = useMemo(() => {
    if (!isPlaying || mode !== 'multiple_choice' || !cardQueue[currentIndex]) return [];
    
    // We only recalculate options if feedback is matching "none" to not switch options while showing feedback
    const currentCard = cardQueue[currentIndex];
    const getAnswer = (c: Card) => direction === 'native_to_target' ? c.wordTranslation : c.wordNative;

    const otherCards = deck.cards.filter(c => c.id !== currentCard.id);
    const wrongAnswers = [...otherCards].sort(() => Math.random() - 0.5).slice(0, 2);
    
    const options = [currentCard, ...wrongAnswers].map(getAnswer);
    return options.sort(() => Math.random() - 0.5);
  }, [currentIndex, isPlaying, mode, cardQueue, direction, deck]);

  // MATCHING GAME LOGIC
  const handleSelectMatching = (side: 'left' | 'right', cid: string) => {
    if (side === 'left') {
      setSelectedLeft(selectedLeft === cid ? null : cid);
    } else {
      setSelectedRight(selectedRight === cid ? null : cid);
    }
  };

  React.useEffect(() => {
    if (selectedLeft && selectedRight) {
      if (selectedLeft === selectedRight) {
        // Correct match!
        setMatchedIds(prev => [...prev, selectedLeft]);
        setSelectedLeft(null);
        setSelectedRight(null);
        
        // Record stat for this card
        setSessionStats(prev => ({ ...prev, correct: prev.correct + 1 }));
        recordAnswer(id === 'review' ? (cardQueue.find(c => c.id === selectedLeft) as any).deckId : deck!.id, selectedLeft, true);
      } else {
        // Wrong match
        setWrongMatch(true);
        setSessionStats(prev => ({ ...prev, wrong: prev.wrong + 1 }));
        setTimeout(() => {
          setSelectedLeft(null);
          setSelectedRight(null);
          setWrongMatch(false);
        }, 600);
      }
    }
  }, [selectedLeft, selectedRight]);

  React.useEffect(() => {
    if (mode === 'matching' && matchedIds.length > 0 && leftColumn.length > 0 && matchedIds.length === leftColumn.length) {
      // Chunk finished
      const nextIndex = matchingGroupIndex + 5;
      if (nextIndex < cardQueue.length) {
        setTimeout(() => {
          const chunk = cardQueue.slice(nextIndex, nextIndex + 5);
          setLeftColumn([...chunk].sort(() => Math.random() - 0.5));
          setRightColumn([...chunk].sort(() => Math.random() - 0.5));
          setMatchingGroupIndex(nextIndex);
          setMatchedIds([]);
          // update progress text based on index
          setCurrentIndex(nextIndex);
        }, 800);
      } else {
        // Game over
        setTimeout(() => {
          finishStudySession(sessionStats.correct, sessionStats.wrong);
        }, 800);
      }
    }
  }, [matchedIds, mode]);

  React.useEffect(() => {
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      const text = e.value ? e.value[0] : '';
      setSpokenText(text);
      if (text) {
        setIsRecording(false);
        Voice.stop();
        // compare check
        const targetWord = (direction === 'native_to_target' ? currentCard.wordTranslation : currentCard.wordNative).toLowerCase().trim();
        const recognizedStr = text.toLowerCase().trim();
        
        // Let's do a loose matching or punctuation trimming
        const cleanTarget = targetWord.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
        const cleanRecognized = recognizedStr.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
        
        if (cleanRecognized.includes(cleanTarget) || cleanTarget.includes(cleanRecognized)) {
          handleProcessAnswer(true);
        } else {
          handleProcessAnswer(false);
        }
      }
    };
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [currentIndex, currentCard, direction]);

  const handleStartRecording = async () => {
    setSpokenText('');
    setFeedback('none');
    try {
      // The parameter here is localization code for ASR
      // E.g., if we are expecting Target language, we pass target lang code.
      // E.g., 'en-US', 'es-ES'
      const targetLangName = direction === 'native_to_target' ? deck?.language : profile?.nativeLanguage;
      let recogCode = 'en-US';
      if (targetLangName) {
        const l = targetLangName.toLowerCase();
        if (l.includes('inglis') || l === 'english') recogCode = 'en-US';
        else if (l.includes('hispaan') || l.includes('espan')) recogCode = 'es-ES';
        else if (l.includes('saksa') || l.includes('german')) recogCode = 'de-DE';
        else if (l.includes('eesti') || l.includes('estonian')) recogCode = 'et-EE';
        else if (l.includes('prantsus') || l.includes('french')) recogCode = 'fr-FR';
      }
      setIsRecording(true);
      await Voice.start(recogCode);
    } catch (e) {
      console.error(e);
      Alert.alert('Viga tuvastusel', 'Sinu seadme mikrofon pole lubatud või seadistatud.');
      setIsRecording(false);
    }
  };

  if (!isPlaying) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft color="#2D3748" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Õppimise seaded</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.settingsContent}>
          <Text style={styles.sectionTitle}>Kuidas sa soovid õppida?</Text>
          
          <TouchableOpacity style={[styles.optionCard, mode === 'simple' && styles.optionCardActive]} onPress={() => setMode('simple')}>
            <Text style={styles.optionTitle}>Mälukaardid</Text>
            <Text style={styles.optionDesc}>Pööra kaarti ja hinda ise, kas teadsid.</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.optionCard, mode === 'multiple_choice' && styles.optionCardActive]} onPress={() => setMode('multiple_choice')}>
            <Text style={styles.optionTitle}>Valikvastused</Text>
            <Text style={styles.optionDesc}>Vali 3 variandi seast õige.</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.optionCard, mode === 'text_input' && styles.optionCardActive]} onPress={() => setMode('text_input')}>
            <Text style={styles.optionTitle}>Kirjutamine</Text>
            <Text style={styles.optionDesc}>Trüki vastus ise sisse.</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.optionCard, mode === 'matching' && styles.optionCardActive]} onPress={() => setMode('matching')}>
            <Text style={styles.optionTitle}>Ühendamine</Text>
            <Text style={styles.optionDesc}>Lohista / vajuta kokku õiged paarid.</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.optionCard, mode === 'speech' && styles.optionCardActive]} onPress={() => setMode('speech')}>
            <Text style={styles.optionTitle}>Rääkimine (Mikrofon)</Text>
            <Text style={styles.optionDesc}>Harjuta hääldust, öeldes vastuse telefoni.</Text>
          </TouchableOpacity>

          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Millal on sõna selge?</Text>
          <TouchableOpacity style={[styles.optionCard, goal === 'once' && styles.optionCardActive]} onPress={() => setGoal('once')}>
            <Text style={styles.optionTitle}>Küsi korra (läbimäng)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.optionCard, goal === 'correct_1' && styles.optionCardActive]} onPress={() => setGoal('correct_1')}>
            <Text style={styles.optionTitle}>Kuni 1 kord õige vastus</Text>
          </TouchableOpacity>

          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Mis suunas õpime?</Text>
          <TouchableOpacity style={[styles.optionCard, direction === 'native_to_target' && styles.optionCardActive]} onPress={() => setDirection('native_to_target')}>
            <Text style={styles.optionTitle}>{profile?.nativeLanguage || 'Emakeel'} {'->'} {deck.language}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.optionCard, direction === 'target_to_native' && styles.optionCardActive]} onPress={() => setDirection('target_to_native')}>
            <Text style={styles.optionTitle}>{deck.language} {'->'} {profile?.nativeLanguage || 'Emakeel'}</Text>
          </TouchableOpacity>
        </ScrollView>
        <View style={styles.footer}>
          <TouchableOpacity style={styles.playButton} onPress={startLearning}>
            <Text style={styles.playButtonText}>Alusta mängu</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleSpeak = (text: string, langName: string) => {
    let code: string | undefined = undefined;
    const l = langName.toLowerCase();
    if (l.includes('inglis') || l === 'english') code = 'en-US';
    else if (l.includes('hispaan') || l.includes('espan')) code = 'es-ES';
    else if (l.includes('saksa') || l.includes('german')) code = 'de-DE';
    else if (l.includes('eesti') || l.includes('estonian')) code = 'et-EE';
    else if (l.includes('prantsus') || l.includes('french')) code = 'fr-FR';
    
    Speech.speak(text, { language: code, rate: 0.8 });
  };

  // PLAYING STATE
  if (!currentCard && mode !== 'matching') return null;

  const currentQuestion = currentCard ? (direction === 'native_to_target' ? currentCard.wordNative : currentCard.wordTranslation) : '';
  const currentAnswer = currentCard ? (direction === 'native_to_target' ? currentCard.wordTranslation : currentCard.wordNative) : '';
  const targetDeckLanguage = id === 'review' ? (currentCard as any)?.language : deck?.language;
  const questionLabel = direction === 'native_to_target' 
    ? `Kuidas on ${targetDeckLanguage} keeles?` 
    : `Kuidas on ${profile?.nativeLanguage || 'emakeeles'}?`;
    
  const questionLang = direction === 'native_to_target' ? profile?.nativeLanguage || 'eesti' : targetDeckLanguage;
  const answerLang = direction === 'native_to_target' ? targetDeckLanguage : profile?.nativeLanguage || 'eesti';

  return (
    <KeyboardAvoidingView style={styles.playContainer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.gameHeader}>
        <TouchableOpacity onPress={() => router.back()}>
          <X color="#2D3748" size={24} />
        </TouchableOpacity>
        <View style={styles.statsBar}>
          <Text style={styles.statCorrect}>✅ {sessionStats.correct}</Text>
          <Text style={styles.statWrong}>❌ {sessionStats.wrong}</Text>
        </View>
        <Text style={styles.progressText}>
          {mode === 'matching' ? `${Math.min(matchingGroupIndex + 5, cardQueue.length)} / ${cardQueue.length}` : `${currentIndex + 1} / ${cardQueue.length}`}
        </Text>
      </View>

      <View style={styles.gameContent}>
        {/* Simple Mode */}
        {mode === 'simple' && (
          <TouchableOpacity style={styles.flashcard} onPress={() => setFlipped(true)} activeOpacity={0.9}>
            {currentCard.emoji ? <Text style={styles.largeEmoji}>{currentCard.emoji}</Text> : null}
            <Text style={styles.wordLabel}>{questionLabel}</Text>
            <View style={styles.wordRow}>
              <Text style={styles.wordMain}>{currentQuestion}</Text>
              <TouchableOpacity onPress={() => handleSpeak(currentQuestion, questionLang)} style={styles.speakButton}>
                <Volume2 size={24} color="#718096" />
              </TouchableOpacity>
            </View>
            
            {flipped ? (
              <View style={styles.flippedContent}>
                <View style={styles.divider} />
                <View style={styles.wordRow}>
                  <Text style={styles.answerText}>{currentAnswer}</Text>
                  <TouchableOpacity onPress={() => handleSpeak(currentAnswer, answerLang)} style={styles.speakButton}>
                    <Volume2 size={28} color="#4299E1" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <Text style={styles.tapToFlip}>Vajuta, et pöörata</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Multiple Choice Mode */}
        {mode === 'multiple_choice' && (
          <View style={styles.multipleChoiceContainer}>
            {currentCard.emoji ? <Text style={styles.largeEmoji}>{currentCard.emoji}</Text> : null}
            <Text style={styles.wordLabel}>{questionLabel}</Text>
            <View style={styles.wordRow}>
              <Text style={styles.wordMain}>{currentQuestion}</Text>
              <TouchableOpacity onPress={() => handleSpeak(currentQuestion, questionLang)} style={styles.speakButton}>
                <Volume2 size={24} color="#718096" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.optionsList}>
              {multipleChoiceOptions.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                let isCorrectAnswer = false;
                let shouldShowWrong = false;
                
                if (feedback !== 'none') {
                  isCorrectAnswer = opt === currentAnswer;
                  shouldShowWrong = isSelected && !isCorrectAnswer;
                }

                return (
                  <TouchableOpacity 
                    key={idx} 
                    style={[
                      styles.mcOption,
                      isCorrectAnswer && styles.mcOptionCorrect,
                      shouldShowWrong && styles.mcOptionWrong
                    ]}
                    disabled={feedback !== 'none'}
                    onPress={() => {
                      setSelectedOption(opt);
                      handleProcessAnswer(opt === currentAnswer);
                    }}
                  >
                    <Text style={styles.mcOptionText}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Text Input Mode */}
        {mode === 'text_input' && (
          <View style={styles.textInputContainer}>
            {currentCard.emoji ? <Text style={styles.largeEmoji}>{currentCard.emoji}</Text> : null}
            <Text style={styles.wordLabel}>{questionLabel}</Text>
            <View style={styles.wordRow}>
              <Text style={styles.wordMain}>{currentQuestion}</Text>
              <TouchableOpacity onPress={() => handleSpeak(currentQuestion, questionLang)} style={styles.speakButton}>
                <Volume2 size={24} color="#718096" />
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={[styles.gameInput, feedback === 'correct' && styles.inputCorrect, feedback === 'incorrect' && styles.inputWrong]}
              placeholder="Trüki siia..."
              placeholderTextColor="#A0AEC0"
              value={textInput}
              onChangeText={setTextInput}
              editable={feedback === 'none'}
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={() => {
                if (feedback === 'none') {
                  Keyboard.dismiss();
                  const isCorrect = textInput.trim().toLowerCase() === currentAnswer.toLowerCase();
                  if (isCorrect) {
                     handleProcessAnswer(true);
                  } else {
                     if (attempts === 0) {
                        const masked = currentAnswer[0] + currentAnswer.substring(1).replace(/[^\s]/g, '_');
                        setHintText(`Vihje: ${masked} (${currentAnswer.length} märki)`);
                        setAttempts(1);
                        setTextInput('');
                     } else {
                        handleProcessAnswer(false);
                     }
                  }
                } else {
                  handleNext();
                }
              }}
            />
            {hintText !== '' && feedback === 'none' && (
              <Text style={styles.hintText}>{hintText}</Text>
            )}
            {feedback === 'none' ? (
              <TouchableOpacity style={styles.submitButton} onPress={() => {
                Keyboard.dismiss();
                const isCorrect = textInput.trim().toLowerCase() === currentAnswer.toLowerCase();
                  if (isCorrect) {
                     handleProcessAnswer(true);
                  } else {
                     if (attempts === 0) {
                        const masked = currentAnswer[0] + currentAnswer.substring(1).replace(/[^\s]/g, '_');
                        setHintText(`Vihje: ${masked} (${currentAnswer.length} märki)`);
                        setAttempts(1);
                        setTextInput('');
                     } else {
                        handleProcessAnswer(false);
                     }
                  }
              }}>
                <Text style={styles.submitButtonText}>Kontrolli</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}

        {/* Matching Mode */}
        {mode === 'matching' && (
          <View style={styles.matchingContainer}>
            <View style={styles.matchingColumn}>
              {leftColumn.map((mc) => {
                const isMatched = matchedIds.includes(mc.id);
                const isSelected = selectedLeft === mc.id;
                const isWrong = isSelected && wrongMatch;
                return (
                  <TouchableOpacity 
                    key={`l-${mc.id}`} 
                    disabled={isMatched}
                    style={[
                      styles.matchCard,
                      isSelected && styles.matchCardSelected,
                      isMatched && styles.matchCardMatched,
                      isWrong && styles.matchCardWrong
                    ]}
                    onPress={() => handleSelectMatching('left', mc.id)}
                  >
                    <Text style={[styles.matchCardText, isMatched && styles.matchCardTextMatched]}>
                      {direction === 'native_to_target' ? mc.wordNative : mc.wordTranslation}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.matchingColumn}>
              {rightColumn.map((mc) => {
                const isMatched = matchedIds.includes(mc.id);
                const isSelected = selectedRight === mc.id;
                const isWrong = isSelected && wrongMatch;
                return (
                  <TouchableOpacity 
                    key={`r-${mc.id}`}
                    disabled={isMatched}
                    style={[
                      styles.matchCard,
                      isSelected && styles.matchCardSelected,
                      isMatched && styles.matchCardMatched,
                      isWrong && styles.matchCardWrong
                    ]}
                    onPress={() => handleSelectMatching('right', mc.id)}
                  >
                    <Text style={[styles.matchCardText, isMatched && styles.matchCardTextMatched]}>
                      {direction === 'native_to_target' ? mc.wordTranslation : mc.wordNative}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* FEEDBACK & ACTIONS */}
      <View style={styles.feedbackArea}>
        {mode === 'simple' && flipped && feedback === 'none' && (
           <View style={styles.answerActions}>
             <TouchableOpacity style={[styles.actionButton, styles.wrongButton]} onPress={() => { handleProcessAnswer(false); setTimeout(handleNext, 0); }}>
               <X color="#FFF" size={32} />
             </TouchableOpacity>
             <TouchableOpacity style={[styles.actionButton, styles.correctButton]} onPress={() => { handleProcessAnswer(true); setTimeout(handleNext, 0); }}>
               <Check color="#FFF" size={32} />
             </TouchableOpacity>
           </View>
        )}

        {feedback !== 'none' && (mode === 'multiple_choice' || mode === 'text_input') && (
          <View style={styles.feedbackBox}>
            <Text style={[styles.feedbackTitle, feedback === 'correct' ? {color: '#48BB78'} : {color: '#F56565'}]}>
              {feedback === 'correct' ? 'Õige vastus! 🎉' : 'Vale vastus! 😅'}
            </Text>
            {feedback === 'incorrect' && currentCard && (
              <View style={styles.correctFeedbackRow}>
                <Text style={styles.feedbackSubtitle}>Õige on: {currentAnswer}</Text>
                <TouchableOpacity onPress={() => handleSpeak(currentAnswer, answerLang)} style={styles.speakButtonSm}>
                  <Volume2 size={20} color="#4A5568" />
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>Järgmine</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingTop: 50, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#EDF2F7' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#2D3748' },
  settingsContent: { padding: 16, flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#4A5568', marginBottom: 12 },
  optionCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 8, borderWidth: 2, borderColor: 'transparent' },
  optionCardActive: { borderColor: '#4299E1', backgroundColor: '#EBF8FF' },
  optionTitle: { fontSize: 16, fontWeight: '600', color: '#2D3748' },
  optionDesc: { fontSize: 14, color: '#718096', marginTop: 4 },
  footer: { padding: 24, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EDF2F7' },
  playButton: { backgroundColor: '#48BB78', padding: 16, borderRadius: 12, alignItems: 'center' },
  playButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },

  // PLAYING STYLES
  playContainer: { flex: 1, backgroundColor: '#EDF2F7' },
  gameHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50 },
  statsBar: { flexDirection: 'row', gap: 16, backgroundColor: '#FFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statCorrect: { fontSize: 14, fontWeight: 'bold', color: '#4A5568' },
  statWrong: { fontSize: 14, fontWeight: 'bold', color: '#4A5568' },
  progressText: { fontSize: 16, fontWeight: '600', color: '#4A5568' },
  gameContent: { flex: 1, padding: 24, justifyContent: 'center' },
  
  flashcard: { backgroundColor: '#FFF', borderRadius: 24, padding: 32, minHeight: 400, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4 },
  largeEmoji: { fontSize: 64, marginBottom: 16, textAlign: 'center' },
  wordLabel: { fontSize: 14, color: '#718096', textTransform: 'uppercase', letterSpacing: 1 },
  wordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  wordMain: { fontSize: 36, fontWeight: 'bold', color: '#2D3748', textAlign: 'center' },
  speakButton: { marginLeft: 12, padding: 8, backgroundColor: '#EDF2F7', borderRadius: 20 },
  speakButtonSm: { marginLeft: 8, padding: 4 },
  tapToFlip: { fontSize: 14, color: '#A0AEC0', marginTop: 40 },
  flippedContent: { alignItems: 'center', width: '100%' },
  divider: { height: 1, width: '80%', backgroundColor: '#EDF2F7', marginVertical: 24 },
  answerText: { fontSize: 32, fontWeight: 'bold', color: '#4299E1', textAlign: 'center' },

  multipleChoiceContainer: { backgroundColor: '#FFF', borderRadius: 24, padding: 24, minHeight: 400, alignItems: 'center' },
  optionsList: { width: '100%', marginTop: 32, gap: 12 },
  mcOption: { backgroundColor: '#F7FAFC', borderWidth: 2, borderColor: '#E2E8F0', padding: 16, borderRadius: 12, alignItems: 'center' },
  mcOptionCorrect: { backgroundColor: '#C6F6D5', borderColor: '#48BB78' },
  mcOptionWrong: { backgroundColor: '#FED7D7', borderColor: '#F56565' },
  mcOptionText: { fontSize: 18, fontWeight: '500', color: '#2D3748' },
  
  textInputContainer: { backgroundColor: '#FFF', borderRadius: 24, padding: 24, minHeight: 300, alignItems: 'center' },
  gameInput: { width: '100%', backgroundColor: '#EDF2F7', padding: 16, borderRadius: 12, fontSize: 20, textAlign: 'center', marginTop: 32, color: '#2D3748', borderWidth: 2, borderColor: 'transparent' },
  inputCorrect: { backgroundColor: '#C6F6D5', borderColor: '#48BB78' },
  inputWrong: { backgroundColor: '#FED7D7', borderColor: '#F56565' },
  hintText: { fontSize: 16, color: '#D69E2E', fontWeight: 'bold', marginTop: 12, textAlign: 'center' },
  submitButton: { backgroundColor: '#4299E1', width: '100%', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  submitButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },

  matchingContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, flex: 1 },
  matchingColumn: { flex: 1, gap: 12, justifyContent: 'center' },
  matchCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, minHeight: 80, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2, borderWidth: 2, borderColor: 'transparent' },
  matchCardSelected: { borderColor: '#4299E1', backgroundColor: '#EBF8FF' },
  matchCardMatched: { backgroundColor: '#C6F6D5', opacity: 0.5, borderColor: '#48BB78' },
  matchCardWrong: { backgroundColor: '#FED7D7', borderColor: '#F56565' },
  matchCardText: { fontSize: 16, fontWeight: '600', color: '#2D3748', textAlign: 'center' },
  matchCardTextMatched: { color: '#48BB78', textDecorationLine: 'line-through' },

  speechArea: { alignItems: 'center', marginTop: 40 },
  micButton: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#4299E1', justifyContent: 'center', alignItems: 'center', shadowColor: '#4299E1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6 },
  micButtonRecording: { backgroundColor: '#E53E3E', shadowColor: '#E53E3E' },
  speechStatusText: { marginTop: 16, fontSize: 16, color: '#718096', fontWeight: '500' },
  spokenResult: { marginTop: 24, fontSize: 18, fontStyle: 'italic', color: '#4299E1', fontWeight: 'bold' },

  feedbackArea: { paddingHorizontal: 24, paddingBottom: 40, minHeight: 120 },
  answerActions: { flexDirection: 'row', justifyContent: 'space-around' },
  actionButton: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  wrongButton: { backgroundColor: '#F56565' },
  correctButton: { backgroundColor: '#48BB78' },
  
  feedbackBox: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4, alignItems: 'center' },
  feedbackTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  correctFeedbackRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  feedbackSubtitle: { fontSize: 16, color: '#4A5568', fontWeight: '600' },
  nextButton: { backgroundColor: '#4299E1', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 12, width: '100%', alignItems: 'center', marginTop: 12 },
  nextButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});
