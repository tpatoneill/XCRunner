import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { colors, spacing, radius, typography } from '../../theme';

export default function ProfileSwitcher({
  currentProfile,
  viewingProfile,
  teamMembers,
  onSelect,
}) {
  const [modalVisible, setModalVisible] = useState(false);

  const isViewingOther = viewingProfile && viewingProfile.id !== currentProfile?.id;
  const displayName = viewingProfile?.display_name || viewingProfile?.email || 'You';

  const handleSelect = (member) => {
    onSelect(member);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.banner, isViewingOther && styles.bannerOther]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <Text style={[styles.bannerText, isViewingOther && styles.bannerTextOther]}>
          Viewing: {isViewingOther ? displayName : 'My Calendar'}
        </Text>
        <Text style={[styles.bannerArrow, isViewingOther && styles.bannerTextOther]}>
          {teamMembers.length > 1 ? '>' : ''}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.dialog}>
            <Text style={styles.title}>Switch Calendar</Text>
            <FlatList
              data={teamMembers}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isActive = item.id === viewingProfile?.id;
                return (
                  <TouchableOpacity
                    style={[styles.memberRow, isActive && styles.memberRowActive]}
                    onPress={() => handleSelect(item)}
                  >
                    <Text
                      style={[
                        styles.memberName,
                        isActive && styles.memberNameActive,
                      ]}
                    >
                      {item.display_name || item.email}
                    </Text>
                    {item.id === currentProfile?.id && (
                      <Text style={styles.youBadge}>You</Text>
                    )}
                    {item.role === 'coach' && (
                      <Text style={styles.coachBadge}>Coach</Text>
                    )}
                  </TouchableOpacity>
                );
              }}
              style={styles.list}
            />
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  bannerOther: {
    backgroundColor: colors.accentLight,
  },
  bannerText: {
    ...typography.small,
    fontWeight: '600',
    color: colors.text,
  },
  bannerTextOther: {
    color: colors.accent,
  },
  bannerArrow: {
    ...typography.body,
    color: colors.textMuted,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 340,
    maxHeight: '60%',
  },
  title: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.md,
  },
  list: {
    maxHeight: 300,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.xs,
  },
  memberRowActive: {
    backgroundColor: colors.accentLight,
  },
  memberName: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  memberNameActive: {
    fontWeight: '600',
    color: colors.accent,
  },
  youBadge: {
    ...typography.micro,
    color: colors.textMuted,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  coachBadge: {
    ...typography.micro,
    color: colors.accent,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  cancelBtn: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  cancelBtnText: {
    ...typography.body,
    color: colors.danger,
    fontWeight: '600',
  },
});
