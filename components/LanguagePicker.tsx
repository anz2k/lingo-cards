import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList, Platform } from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';
import { LANGUAGES } from '../constants/languages';
import { useAppTheme } from '../hooks/useAppTheme';
import type { ThemeColors } from '../constants/theme';

export { LANGUAGES };

interface LanguagePickerProps {
  value: string;
  onSelect: (value: string) => void;
  placeholder?: string;
}

export function LanguagePicker({
  value,
  onSelect,
  placeholder = 'Vali keel',
}: LanguagePickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const selectedLabel = LANGUAGES.find((l) => l.value === value)?.label || value;

  return (
    <>
      <TouchableOpacity
        style={styles.pickerButton}
        onPress={() => setModalVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={value ? `Valitud keel: ${selectedLabel}` : placeholder}
      >
        <Text style={[styles.pickerText, !value && styles.placeholderText]}>
          {value ? selectedLabel : placeholder}
        </Text>
        <ChevronDown size={20} color={colors.textMuted} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Vali keel</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtn}>Sulge</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={LANGUAGES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.languageItem}
                  onPress={() => {
                    onSelect(item.value);
                    setModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.languageText,
                      value === item.value && styles.languageTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {value === item.value && <Check size={20} color={colors.success} />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    pickerButton: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 24,
    },
    pickerText: {
      fontSize: 16,
      color: colors.textPrimary,
    },
    placeholderText: {
      color: colors.textMuted,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '70%',
      paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.textPrimary,
    },
    closeBtn: {
      fontSize: 16,
      color: colors.primary,
      fontWeight: '600',
    },
    languageItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    languageText: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    languageTextSelected: {
      fontWeight: 'bold',
      color: colors.success,
    },
  });
