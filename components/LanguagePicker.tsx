import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList, Platform } from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';

export const LANGUAGES = [
  { label: 'Eesti', value: 'eesti' },
  { label: 'Inglise', value: 'inglise' },
  { label: 'Hispaania', value: 'hispaania' },
  { label: 'Saksa', value: 'saksa' },
  { label: 'Prantsuse', value: 'prantsuse' },
  { label: 'Vene', value: 'vene' },
  { label: 'Soome', value: 'soome' },
  { label: 'Rootsi', value: 'rootsi' },
  { label: 'Itaalia', value: 'itaalia' },
  { label: 'Jaapani', value: 'jaapani' },
];

interface LanguagePickerProps {
  value: string;
  onSelect: (value: string) => void;
  placeholder?: string;
}

export function LanguagePicker({ value, onSelect, placeholder = 'Vali keel' }: LanguagePickerProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedLabel = LANGUAGES.find(l => l.value === value)?.label || value;

  return (
    <>
      <TouchableOpacity 
        style={styles.pickerButton} 
        onPress={() => setModalVisible(true)}
      >
        <Text style={[styles.pickerText, !value && styles.placeholderText]}>
          {value ? selectedLabel : placeholder}
        </Text>
        <ChevronDown size={20} color="#718096" />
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
                  <Text style={[styles.languageText, value === item.value && styles.languageTextSelected]}>
                    {item.label}
                  </Text>
                  {value === item.value && <Check size={20} color="#48BB78" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pickerButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  pickerText: {
    fontSize: 16,
    color: '#2D3748',
  },
  placeholderText: {
    color: '#A0AEC0',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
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
    borderBottomColor: '#EDF2F7',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3748',
  },
  closeBtn: {
    fontSize: 16,
    color: '#4299E1',
    fontWeight: '600',
  },
  languageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  languageText: {
    fontSize: 16,
    color: '#4A5568',
  },
  languageTextSelected: {
    fontWeight: 'bold',
    color: '#48BB78',
  }
});
