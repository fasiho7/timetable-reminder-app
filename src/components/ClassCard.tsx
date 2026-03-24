import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '../constants/theme';
import { ClassItem } from '../types/schedule';

type Props = {
  item: ClassItem;
  accent?: string;
};

export function ClassCard({ item, accent = colors.primary }: Props) {
  return (
    <View style={styles.card}>
      <View style={[styles.strip, { backgroundColor: accent }]} />
      <View style={styles.content}>
        <Text style={styles.course}>{item.course}</Text>
        <Text style={styles.meta}>
          {item.startTime} - {item.endTime}
        </Text>
        <Text style={styles.meta}>{item.location || 'Location not set'}</Text>
        {item.instructor ? <Text style={styles.meta}>Instructor: {item.instructor}</Text> : null}
        {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  strip: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: spacing.md,
    gap: 4,
  },
  course: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
  },
  notes: {
    color: colors.warning,
    fontSize: 13,
    marginTop: 4,
  },
});
