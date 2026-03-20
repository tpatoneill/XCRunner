import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { colors, spacing, radius, typography } from '../../theme';

const NUM_COLUMNS = 3;
const AVATAR_SIZE = 72;

function ProfileItem({ profile, onSelect }) {
  const isCoach = profile.role === 'coach';
  const avatarContent = profile.avatar_url ? null : (profile.emoji || '');

  return (
    <TouchableOpacity
      style={styles.item}
      activeOpacity={0.6}
      onPress={() => onSelect(profile)}
    >
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          {profile.avatar_url ? (
            <View style={styles.avatarImageWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarEmoji}>{avatarContent}</Text>
              </View>
              {/* Image will overlay when available */}
              <View style={[StyleSheet.absoluteFill, styles.avatar]}>
                <ProfileImage uri={profile.avatar_url} />
              </View>
            </View>
          ) : (
            <Text style={styles.avatarEmoji}>{avatarContent}</Text>
          )}
        </View>
        {isCoach && (
          <View style={styles.coachBadge}>
            <Text style={styles.coachBadgeText}>Coach</Text>
          </View>
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {profile.name}
      </Text>
    </TouchableOpacity>
  );
}

function ProfileImage({ uri }) {
  const [loaded, setLoaded] = React.useState(false);
  const ImageComponent = require('react-native').Image;

  return (
    <ImageComponent
      source={{ uri }}
      style={[styles.avatarImg, !loaded && { opacity: 0 }]}
      onLoad={() => setLoaded(true)}
    />
  );
}

export default function ProfileGrid({ members, onSelectProfile }) {
  const renderItem = ({ item }) => (
    <ProfileItem profile={item} onSelect={onSelectProfile} />
  );

  return (
    <FlatList
      data={members}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={NUM_COLUMNS}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.grid}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  row: {
    justifyContent: 'flex-start',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  item: {
    alignItems: 'center',
    width: AVATAR_SIZE + spacing.lg,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: spacing.xs,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImageWrap: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
  },
  avatarImg: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  avatarEmoji: {
    fontSize: 30,
  },
  coachBadge: {
    position: 'absolute',
    bottom: -2,
    right: -4,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.pageBg,
  },
  coachBadgeText: {
    ...typography.micro,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  name: {
    ...typography.small,
    color: colors.text,
    textAlign: 'center',
    maxWidth: AVATAR_SIZE + spacing.md,
  },
});
