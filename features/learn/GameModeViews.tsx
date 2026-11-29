import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Volume2, Mic, MicOff, Check, X } from 'lucide-react-native';
import { createLearnStyles, LearnStyles } from './styles';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ThemeColors } from '../../constants/theme';
import type { Direction, FeedbackState, GameMode, StudyCard } from './types';

function useLearnStyles(): { styles: LearnStyles; colors: ThemeColors } {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createLearnStyles(colors), [colors]);
  return { styles, colors };
}

interface QuestionPromptProps {
  emoji?: string;
  questionLabel: string;
  question: string;
  onSpeakQuestion: () => void;
  styles: LearnStyles;
  colors: ThemeColors;
}

function QuestionPrompt({
  emoji,
  questionLabel,
  question,
  onSpeakQuestion,
  styles,
  colors,
}: QuestionPromptProps) {
  return (
    <>
      {emoji ? <Text style={styles.largeEmoji}>{emoji}</Text> : null}
      <Text style={styles.wordLabel}>{questionLabel}</Text>
      <View style={styles.wordRow}>
        <Text style={styles.wordMain}>{question}</Text>
        <TouchableOpacity
          onPress={onSpeakQuestion}
          style={styles.speakButton}
          accessibilityRole="button"
          accessibilityLabel="Kuula küsimust"
        >
          <Volume2 size={24} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
    </>
  );
}

interface FlashcardModeProps {
  card: StudyCard;
  questionLabel: string;
  question: string;
  answer: string;
  flipped: boolean;
  onFlip: () => void;
  onSpeakQuestion: () => void;
  onSpeakAnswer: () => void;
}

export function FlashcardMode({
  card,
  questionLabel,
  question,
  answer,
  flipped,
  onFlip,
  onSpeakQuestion,
  onSpeakAnswer,
}: FlashcardModeProps) {
  const { styles, colors } = useLearnStyles();

  return (
    <TouchableOpacity style={styles.flashcard} onPress={onFlip} activeOpacity={0.9}>
      <QuestionPrompt
        emoji={card.emoji}
        questionLabel={questionLabel}
        question={question}
        onSpeakQuestion={onSpeakQuestion}
        styles={styles}
        colors={colors}
      />

      {flipped ? (
        <View style={styles.flippedContent}>
          <View style={styles.divider} />
          <View style={styles.wordRow}>
            <Text style={styles.answerText}>{answer}</Text>
            <TouchableOpacity
              onPress={onSpeakAnswer}
              style={styles.speakButton}
              accessibilityRole="button"
              accessibilityLabel="Kuula vastust"
            >
              <Volume2 size={28} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <Text style={styles.tapToFlip}>Vajuta, et pöörata</Text>
      )}
    </TouchableOpacity>
  );
}

interface MultipleChoiceModeProps {
  card: StudyCard;
  questionLabel: string;
  question: string;
  answer: string;
  options: string[];
  selectedOption: string | null;
  feedback: FeedbackState;
  onSelect: (option: string) => void;
  onSpeakQuestion: () => void;
}

export function MultipleChoiceMode({
  card,
  questionLabel,
  question,
  answer,
  options,
  selectedOption,
  feedback,
  onSelect,
  onSpeakQuestion,
}: MultipleChoiceModeProps) {
  const { styles, colors } = useLearnStyles();

  return (
    <View style={styles.multipleChoiceContainer}>
      <QuestionPrompt
        emoji={card.emoji}
        questionLabel={questionLabel}
        question={question}
        onSpeakQuestion={onSpeakQuestion}
        styles={styles}
        colors={colors}
      />

      <View style={styles.optionsList}>
        {options.map((opt, idx) => {
          const isSelected = selectedOption === opt;
          const isCorrectAnswer = feedback !== 'none' && opt === answer;
          const shouldShowWrong = feedback !== 'none' && isSelected && !isCorrectAnswer;

          return (
            <TouchableOpacity
              key={`${opt}-${idx}`}
              style={[
                styles.mcOption,
                isCorrectAnswer && styles.mcOptionCorrect,
                shouldShowWrong && styles.mcOptionWrong,
              ]}
              disabled={feedback !== 'none'}
              onPress={() => onSelect(opt)}
            >
              <Text style={styles.mcOptionText}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

interface TextInputModeProps {
  card: StudyCard;
  questionLabel: string;
  question: string;
  value: string;
  hintText: string;
  feedback: FeedbackState;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  onNext: () => void;
  onSpeakQuestion: () => void;
}

export function TextInputMode({
  card,
  questionLabel,
  question,
  value,
  hintText,
  feedback,
  onChangeText,
  onSubmit,
  onNext,
  onSpeakQuestion,
}: TextInputModeProps) {
  const { styles, colors } = useLearnStyles();

  return (
    <View style={styles.textInputContainer}>
      <QuestionPrompt
        emoji={card.emoji}
        questionLabel={questionLabel}
        question={question}
        onSpeakQuestion={onSpeakQuestion}
        styles={styles}
        colors={colors}
      />

      <TextInput
        style={[
          styles.gameInput,
          feedback === 'correct' && styles.inputCorrect,
          feedback === 'incorrect' && styles.inputWrong,
        ]}
        placeholder="Trüki siia..."
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        editable={feedback === 'none'}
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={() => {
          if (feedback === 'none') onSubmit();
          else onNext();
        }}
      />
      {hintText !== '' && feedback === 'none' && <Text style={styles.hintText}>{hintText}</Text>}
      {feedback === 'none' ? (
        <TouchableOpacity style={styles.submitButton} onPress={onSubmit}>
          <Text style={styles.submitButtonText}>Kontrolli</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

interface SpeechModeProps {
  card: StudyCard;
  questionLabel: string;
  question: string;
  isRecording: boolean;
  spokenText: string;
  feedback: FeedbackState;
  onToggleRecording: () => void;
  onSpeakQuestion: () => void;
}

export function SpeechMode({
  card,
  questionLabel,
  question,
  isRecording,
  spokenText,
  feedback,
  onToggleRecording,
  onSpeakQuestion,
}: SpeechModeProps) {
  const { styles, colors } = useLearnStyles();

  return (
    <View style={styles.textInputContainer}>
      <QuestionPrompt
        emoji={card.emoji}
        questionLabel={questionLabel}
        question={question}
        onSpeakQuestion={onSpeakQuestion}
        styles={styles}
        colors={colors}
      />

      <View style={styles.speechArea}>
        <TouchableOpacity
          style={[styles.micButton, isRecording && styles.micButtonRecording]}
          disabled={feedback !== 'none'}
          onPress={onToggleRecording}
          accessibilityRole="button"
          accessibilityLabel={isRecording ? 'Peata salvestamine' : 'Alusta rääkimist'}
        >
          {isRecording ? <MicOff color="#FFF" size={40} /> : <Mic color="#FFF" size={40} />}
        </TouchableOpacity>
        <Text style={styles.speechStatusText}>
          {isRecording ? 'Kuulan... räägi nüüd' : 'Vajuta mikrofonile ja ütle vastus'}
        </Text>
        {spokenText !== '' && <Text style={styles.spokenResult}>{`"${spokenText}"`}</Text>}
      </View>
    </View>
  );
}

interface MatchingModeProps {
  leftColumn: StudyCard[];
  rightColumn: StudyCard[];
  matchedIds: string[];
  selectedLeft: string | null;
  selectedRight: string | null;
  wrongMatch: boolean;
  direction: Direction;
  onSelect: (side: 'left' | 'right', cardId: string) => void;
}

export function MatchingMode({
  leftColumn,
  rightColumn,
  matchedIds,
  selectedLeft,
  selectedRight,
  wrongMatch,
  direction,
  onSelect,
}: MatchingModeProps) {
  const { styles } = useLearnStyles();

  return (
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
                isWrong && styles.matchCardWrong,
              ]}
              onPress={() => onSelect('left', mc.id)}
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
                isWrong && styles.matchCardWrong,
              ]}
              onPress={() => onSelect('right', mc.id)}
            >
              <Text style={[styles.matchCardText, isMatched && styles.matchCardTextMatched]}>
                {direction === 'native_to_target' ? mc.wordTranslation : mc.wordNative}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

interface FeedbackFooterProps {
  mode: GameMode;
  flipped: boolean;
  feedback: FeedbackState;
  answer: string;
  onSimpleAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
  onSpeakAnswer: () => void;
}

export function FeedbackFooter({
  mode,
  flipped,
  feedback,
  answer,
  onSimpleAnswer,
  onNext,
  onSpeakAnswer,
}: FeedbackFooterProps) {
  const { styles, colors } = useLearnStyles();

  return (
    <View style={styles.feedbackArea}>
      {mode === 'simple' && flipped && feedback === 'none' && (
        <View style={styles.answerActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.wrongButton]}
            onPress={() => onSimpleAnswer(false)}
            accessibilityRole="button"
            accessibilityLabel="Ei teadnud"
          >
            <X color="#FFF" size={32} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.correctButton]}
            onPress={() => onSimpleAnswer(true)}
            accessibilityRole="button"
            accessibilityLabel="Teadsin"
          >
            <Check color="#FFF" size={32} />
          </TouchableOpacity>
        </View>
      )}

      {feedback !== 'none' &&
        (mode === 'multiple_choice' || mode === 'text_input' || mode === 'speech') && (
          <View style={styles.feedbackBox}>
            <Text
              style={[
                styles.feedbackTitle,
                feedback === 'correct' ? { color: colors.success } : { color: colors.danger },
              ]}
            >
              {feedback === 'correct' ? 'Õige vastus! 🎉' : 'Vale vastus! 😅'}
            </Text>
            {feedback === 'incorrect' && answer !== '' && (
              <View style={styles.correctFeedbackRow}>
                <Text style={styles.feedbackSubtitle}>Õige on: {answer}</Text>
                <TouchableOpacity
                  onPress={onSpeakAnswer}
                  style={styles.speakButtonSm}
                  accessibilityRole="button"
                  accessibilityLabel="Kuula õiget vastust"
                >
                  <Volume2 size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity style={styles.nextButton} onPress={onNext}>
              <Text style={styles.nextButtonText}>Järgmine</Text>
            </TouchableOpacity>
          </View>
        )}
    </View>
  );
}
