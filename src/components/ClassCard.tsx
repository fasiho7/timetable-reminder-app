import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '../constants/theme';
import { ClassItem as ModernClassItem } from '../types';
import { ClassItem as LegacyClassItem } from '../types/schedule';

type Props = {
  item: LegacyClassItem | ModernClassItem;
  accent?: string;
};

export function ClassCard({ item, accent = colors.primary }: Props) {
  const course = 'course' in item ? item.course : item.subject;
  const location = 'location' in item ? item.location : item.room;
  const instructor = 'instructor' in item ? item.instructor : undefined;
  const notes = 'notes' in item ? item.notes : undefined;

  return (
    <View style={styles.card}>
      <View style={[styles.strip, { backgroundColor: accent }]} />
      <View style={styles.content}>
        <Text style={styles.course}>{course}</Text>
        <Text style={styles.meta}>
          {item.startTime} - {item.endTime}
        </Text>
        <Text style={styles.meta}>{location || 'Location not set'}</Text>
        {instructor ? <Text style={styles.meta}>Instructor: {instructor}</Text> : null}
        {notes ? <Text style={styles.notes}>{notes}</Text> : null}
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
