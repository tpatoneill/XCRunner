import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { getWorkouts } from '../../../../shared/api/workouts';
import { colors, spacing, radius, typography } from '../../theme';

const TYPE_BADGE_COLORS = {
  base: colors.accentLight,
  tempo: '#FFF3E0',
  long: '#E8F5E9',
  rest: colors.surfaceAlt,
};

export default function LibraryStrip({ onSelect, disabled }) {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getWorkouts();
        if (!cancelled) setWorkouts(data.filter((w) => w.type !== 'rest'));
      } catch {
        // silently fail — strip just stays empty
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingRow}>
        <ActivityIndicator size="small" color={colors.accent} />
      </View>
    );
  }

  if (workouts.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>Library</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
      >
        {workouts.map((w) => (
          <TouchableOpacity
            key={w.id}
            style={[
              styles.card,
              { backgroundColor: TYPE_BADGE_COLORS[w.type] || colors.surfaceAlt },
              disabled && styles.cardDisabled,
            ]}
            activeOpacity={disabled ? 1 : 0.6}
            onPress={() => {
              if (!disabled) onSelect(w);
            }}
          >
            <Text style={styles.cardType}>{w.type}</Text>
            <Text style={styles.cardName} numberOfLines={1}>
              {w.name}
            </Text>
            <Text style={styles.cardMiles}>{w.miles} mi</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  heading: {
    ...typography.small,
    fontWeight: '600',
    color: colors.textMuted,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  strip: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  card: {
    width: 100,
    height: 72,
    borderRadius: radius.md,
    padding: spacing.sm,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDisabled: {
    opacity: 0.4,
  },
  cardType: {
    ...typography.micro,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  cardName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  cardMiles: {
    ...typography.micro,
    color: colors.textMuted,
  },
  loadingRow: {
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
