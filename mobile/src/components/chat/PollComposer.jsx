import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, typography, spacing, radius } from '../../theme';

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;

/**
 * PollComposer — modal for creating a poll.
 *
 * Props:
 *   visible   – boolean
 *   onClose   – () => void
 *   onCreate  – (question: string, options: string[]) => void
 */
export default function PollComposer({ visible, onClose, onCreate }) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);

  const canSubmit =
    question.trim().length > 0 &&
    options.filter((o) => o.trim().length > 0).length >= MIN_OPTIONS;

  const addOption = () => {
    if (options.length >= MAX_OPTIONS) return;
    setOptions([...options, '']);
  };

  const removeOption = (index) => {
    if (options.length <= MIN_OPTIONS) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  const updateOption = (index, value) => {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  };

  const handleCreate = () => {
    if (!canSubmit) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const trimmed = options.filter((o) => o.trim().length > 0).map((o) => o.trim());
    onCreate(question.trim(), trimmed);
    // Reset
    setQuestion('');
    setOptions(['', '']);
    onClose();
  };

  const handleClose = () => {
    setQuestion('');
    setOptions(['', '']);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Create Poll</Text>
          <TouchableOpacity onPress={handleCreate} disabled={!canSubmit}>
            <Text
              style={[styles.createText, !canSubmit && styles.createDisabled]}
            >
              Create
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Question */}
          <Text style={styles.label}>Question</Text>
          <TextInput
            style={styles.questionInput}
            placeholder="Ask a question..."
            placeholderTextColor={colors.textMuted}
            value={question}
            onChangeText={setQuestion}
            multiline
            maxLength={200}
          />

          {/* Options */}
          <Text style={[styles.label, { marginTop: spacing.lg }]}>
            Options ({options.length}/{MAX_OPTIONS})
          </Text>
          {options.map((opt, idx) => (
            <View key={idx} style={styles.optionRow}>
              <TextInput
                style={styles.optionInput}
                placeholder={`Option ${idx + 1}`}
                placeholderTextColor={colors.textMuted}
                value={opt}
                onChangeText={(v) => updateOption(idx, v)}
                maxLength={100}
              />
              {options.length > MIN_OPTIONS && (
                <TouchableOpacity
                  onPress={() => removeOption(idx)}
                  style={styles.removeBtn}
                >
                  <Text style={styles.removeText}>x</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

          {options.length < MAX_OPTIONS && (
            <TouchableOpacity onPress={addOption} style={styles.addBtn}>
              <Text style={styles.addText}>+ Add option</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.pageBg },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  cancelText: {
    ...typography.body,
    color: colors.accent,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.text,
  },
  createText: {
    ...typography.body,
    color: colors.accent,
    fontWeight: '600',
  },
  createDisabled: {
    opacity: 0.35,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  label: {
    ...typography.small,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  questionInput: {
    ...typography.body,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 60,
    color: colors.text,
    textAlignVertical: 'top',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  optionInput: {
    ...typography.body,
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
  },
  removeBtn: {
    marginLeft: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    ...typography.small,
    color: colors.danger,
    fontWeight: '700',
  },
  addBtn: {
    paddingVertical: spacing.sm,
  },
  addText: {
    ...typography.body,
    color: colors.accent,
    fontWeight: '500',
  },
});
