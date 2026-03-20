import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, radius, typography } from '../../theme';

const PIN_LENGTH = 4;
const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
];

export default function PinPad({ profile, onSubmit, loading }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = useCallback(() => {
    setError(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start(() => {
      setTimeout(() => {
        setPin('');
        setError(false);
      }, 300);
    });
  }, [shakeAnim]);

  const handleKeyPress = useCallback(
    (key) => {
      if (loading) return;

      if (key === 'del') {
        setPin((prev) => prev.slice(0, -1));
        setError(false);
        return;
      }

      if (key === '') return;

      const next = pin + key;
      if (next.length > PIN_LENGTH) return;

      setPin(next);

      if (next.length === PIN_LENGTH) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onSubmit(next).catch(() => {
          shake();
        });
      }
    },
    [pin, loading, onSubmit, shake],
  );

  const avatarContent = profile?.avatar_url ? null : (profile?.emoji || '');
  const displayName = profile?.name || 'Athlete';

  return (
    <View style={styles.container}>
      {/* Selected profile avatar */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          {profile?.avatar_url ? (
            <Animated.Image
              source={{ uri: profile.avatar_url }}
              style={styles.avatarImage}
            />
          ) : (
            <Text style={styles.avatarEmoji}>{avatarContent}</Text>
          )}
        </View>
        <Text style={styles.profileName}>{displayName}</Text>
      </View>

      {/* Dot indicators */}
      <Animated.View
        style={[styles.dotsRow, { transform: [{ translateX: shakeAnim }] }]}
      >
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < pin.length && (error ? styles.dotFilledError : styles.dotFilled),
            ]}
          />
        ))}
      </Animated.View>

      {error && (
        <Text style={styles.errorText}>Wrong PIN. Try again.</Text>
      )}

      {/* Keypad */}
      <View style={styles.keypad}>
        {KEYS.map((row, ri) => (
          <View key={ri} style={styles.keyRow}>
            {row.map((key) => {
              if (key === '') {
                return <View key="empty" style={styles.keyEmpty} />;
              }
              const isDel = key === 'del';
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.key, isDel && styles.keyDel]}
                  activeOpacity={0.5}
                  onPress={() => handleKeyPress(key)}
                  disabled={loading}
                >
                  <Text style={[styles.keyText, isDel && styles.keyDelText]}>
                    {isDel ? '\u232B' : key}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const AVATAR_SIZE = 64;
const DOT_SIZE = 16;
const KEY_WIDTH = 72;
const KEY_HEIGHT = 56;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarImage: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  avatarEmoji: {
    fontSize: 28,
  },
  profileName: {
    ...typography.h2,
    color: colors.text,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  dotFilledError: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  errorText: {
    ...typography.small,
    color: colors.danger,
    marginBottom: spacing.md,
  },
  keypad: {
    marginTop: spacing.md,
  },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  key: {
    width: KEY_WIDTH,
    height: KEY_HEIGHT,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  keyDel: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  keyEmpty: {
    width: KEY_WIDTH,
    height: KEY_HEIGHT,
  },
  keyText: {
    fontSize: 26,
    fontWeight: '400',
    color: colors.text,
  },
  keyDelText: {
    fontSize: 24,
    color: colors.textMuted,
  },
});
