import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { colors, spacing, radius, typography } from '../../theme';
import { supabase } from '../../../../shared/api/supabase';
import { register } from '../../../../shared/api/auth';
import { hashPin } from '../../../../shared/utils/pins';

const EMOJIS = [
  '\uD83C\uDFC3', '\u26A1', '\uD83D\uDD25', '\uD83C\uDF1F', '\uD83D\uDE80',
  '\uD83C\uDFAF', '\uD83E\uDD85', '\uD83D\uDC06', '\uD83D\uDCAA', '\uD83C\uDF3F',
  '\u2B50', '\uD83C\uDF08', '\uD83E\uDDA2', '\uD83D\uDC22', '\uD83E\uDD89',
];

function randomEmoji() {
  return EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
}

export default function AddMemberModal({ visible, onClose, teamId, onMemberAdded }) {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setName('');
    setPin('');
    setConfirmPin('');
    setLoading(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleAdd = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Missing Name', 'Please enter a name for the new member.');
      return;
    }
    if (pin.length < 4) {
      Alert.alert('Invalid PIN', 'PIN must be at least 4 digits.');
      return;
    }
    if (pin !== confirmPin) {
      Alert.alert('PIN Mismatch', 'The PINs do not match. Please try again.');
      return;
    }

    setLoading(true);
    try {
      // 1. Create profile row
      const emoji = randomEmoji();
      const pinHash = hashPin(pin);

      const { data: profile, error: insertErr } = await supabase
        .from('profiles')
        .insert({
          name: trimmedName,
          emoji,
          pin_hash: pinHash,
          team_id: teamId,
          role: 'member',
        })
        .select()
        .single();

      if (insertErr) throw insertErr;

      // 2. Register auth account for new profile
      await register(profile.id, pin);

      onMemberAdded?.(profile);
      handleClose();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to add member.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.wrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} hitSlop={12}>
            <Text style={styles.cancelBtn}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Member</Text>
          <View style={{ width: 60 }} />
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Runner's name"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoFocus
          />

          <Text style={styles.label}>PIN</Text>
          <TextInput
            style={styles.input}
            placeholder="At least 4 digits"
            placeholderTextColor={colors.textMuted}
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={8}
          />

          <Text style={styles.label}>Confirm PIN</Text>
          <TextInput
            style={styles.input}
            placeholder="Re-enter PIN"
            placeholderTextColor={colors.textMuted}
            value={confirmPin}
            onChangeText={setConfirmPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={8}
          />

          <TouchableOpacity
            style={[styles.addBtn, loading && styles.addBtnDisabled]}
            onPress={handleAdd}
            activeOpacity={0.7}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.addBtnText}>Add to Team</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  cancelBtn: {
    ...typography.body,
    color: colors.accent,
    width: 60,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.text,
  },
  form: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  label: {
    ...typography.small,
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
    marginTop: spacing.lg,
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
  },
  addBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    marginTop: spacing.xl + spacing.md,
  },
  addBtnDisabled: {
    opacity: 0.6,
  },
  addBtnText: {
    ...typography.body,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
