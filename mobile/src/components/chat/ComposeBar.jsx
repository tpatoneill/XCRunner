import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Image,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { colors, typography, spacing, radius } from '../../theme';

/**
 * ComposeBar — bottom-pinned input bar for sending messages.
 *
 * Props:
 *   avatarUrl      – current user's avatar URL (string | null)
 *   avatarInitial  – fallback letter
 *   onSendText     – (text: string) => void
 *   onSendPhoto    – (uri: string, fileName: string) => void
 *   onOpenPoll     – () => void
 *   sending        – boolean, disables send while in-flight
 */
export default function ComposeBar({
  avatarUrl,
  avatarInitial,
  onSendText,
  onSendPhoto,
  onOpenPoll,
  sending,
}) {
  const [text, setText] = useState('');

  const canSend = text.trim().length > 0 && !sending;

  const handleSend = () => {
    if (!canSend) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSendText(text.trim());
    setText('');
  };

  const handleCamera = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
    });

    if (result.canceled || !result.assets?.length) return;

    const asset = result.assets[0];
    const fileName = asset.fileName ?? `photo_${Date.now()}.jpg`;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSendPhoto(asset.uri, fileName);
  };

  return (
    <View style={styles.container}>
      {/* Utility row: Camera + Poll */}
      <View style={styles.utilRow}>
        <TouchableOpacity onPress={handleCamera} style={styles.utilBtn}>
          <Text style={styles.utilIcon}>📷</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenPoll} style={styles.utilBtn}>
          <Text style={styles.utilIcon}>📊</Text>
        </TouchableOpacity>
      </View>

      {/* Main input row */}
      <View style={styles.inputRow}>
        {/* Avatar */}
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarInitial}>
              {(avatarInitial ?? '?')[0].toUpperCase()}
            </Text>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Write a message..."
          placeholderTextColor={colors.textMuted}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
          editable={!sending}
        />

        <TouchableOpacity
          style={[styles.sendBtn, !canSend && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!canSend}
        >
          {sending ? (
            <ActivityIndicator size="small" color={colors.surface} />
          ) : (
            <Text style={styles.sendArrow}>↑</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  utilRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  utilBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  utilIcon: {
    fontSize: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: spacing.sm,
    marginBottom: 4,
  },
  avatarPlaceholder: {
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    ...typography.micro,
    fontWeight: '600',
    color: colors.accent,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    maxHeight: 100,
  },
  sendBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
    marginBottom: 2,
  },
  sendBtnDisabled: {
    opacity: 0.35,
  },
  sendArrow: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: '700',
    marginTop: -1,
  },
});
