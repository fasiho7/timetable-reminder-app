import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../constants/theme';

type Props = {
  title: string;
  message?: string;
  description?: string;
};

export function EmptyState({ title, message, description }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{description ?? message ?? ''}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  message: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
});
