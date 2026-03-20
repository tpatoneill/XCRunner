import React, { useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { generateWeek } from '../../../../shared/utils/generator';
import { TIERS } from '../../../../shared/utils/tiers';
import { colors, spacing, radius, typography, TIER_STYLES } from '../../theme';

export default function GenerateModal({ visible, onClose, tierId, onApply }) {
  const [preview, setPreview] = useState(null);
  const [selectedTier, setSelectedTier] = useState(tierId || 'novice');
  const [applying, setApplying] = useState(false);

  const buildPreview = useCallback(() => {
    const result = generateWeek(selectedTier);
    setPreview(result);
  }, [selectedTier]);

  // Generate preview when modal opens or tier changes
  React.useEffect(() => {
    if (visible) {
      buildPreview();
    } else {
      setPreview(null);
    }
  }, [visible, selectedTier, buildPreview]);

  const handleReshuffle = () => {
    buildPreview();
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      await onApply(selectedTier);
      onClose();
    } catch {
      // error handled upstream
    } finally {
      setApplying(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Generate Week</Text>
            <TouchableOpacity onPress={onClose} hitSlop={12}>
              <Text style={styles.closeBtn}>Cancel</Text>
            </TouchableOpacity>
          </View>

          {/* Tier picker */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tierRow}
          >
            {TIERS.map((t) => {
              const active = t.id === selectedTier;
              const tStyle = TIER_STYLES[t.id] || {};
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[
                    styles.tierPill,
                    active && { backgroundColor: tStyle.bg, borderColor: tStyle.bg },
                  ]}
                  onPress={() => setSelectedTier(t.id)}
                >
                  <Text
                    style={[
                      styles.tierPillText,
                      active && { color: tStyle.color },
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Preview */}
          {preview ? (
            <ScrollView style={styles.previewList}>
              {preview.days.map((day) => (
                <View key={day.dayOfWeek} style={styles.previewRow}>
                  <Text style={styles.previewDay}>{day.dayName.slice(0, 3)}</Text>
                  <Text style={styles.previewType}>{day.type}</Text>
                  <Text style={styles.previewMiles}>
                    {day.miles > 0 ? `${day.miles} mi` : 'Rest'}
                  </Text>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{preview.total} mi</Text>
              </View>
            </ScrollView>
          ) : (
            <ActivityIndicator style={{ marginVertical: spacing.xl }} />
          )}

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.reshuffleBtn}
              onPress={handleReshuffle}
            >
              <Text style={styles.reshuffleBtnText}>Reshuffle</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.applyBtn, applying && styles.btnDisabled]}
              onPress={handleApply}
              disabled={applying}
            >
              {applying ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.applyBtnText}>Apply</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingBottom: 34, // safe area bottom
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  closeBtn: {
    ...typography.body,
    color: colors.accent,
  },
  tierRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  tierPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  tierPillText: {
    ...typography.small,
    fontWeight: '500',
    color: colors.textMuted,
  },
  previewList: {
    paddingHorizontal: spacing.lg,
    maxHeight: 280,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  previewDay: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    width: 40,
  },
  previewType: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
    textTransform: 'capitalize',
  },
  previewMiles: {
    ...typography.body,
    fontWeight: '500',
    color: colors.text,
    width: 60,
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  totalLabel: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  totalValue: {
    ...typography.body,
    fontWeight: '700',
    color: colors.accent,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  reshuffleBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  reshuffleBtnText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  applyBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
  },
  applyBtnText: {
    ...typography.body,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
