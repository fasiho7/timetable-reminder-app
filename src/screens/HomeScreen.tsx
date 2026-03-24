import { StyleSheet, Text, View } from 'react-native';

import { ClassCard } from '../components/ClassCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { colors, spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useSchedule } from '../hooks/useSchedule';
import { getTodayName, getTodaySchedule, getUpcomingClass, sortClasses } from '../lib/datetime';

export function HomeScreen() {
  const { user } = useAuth();
  const { schedule, loading } = useSchedule(user?.uid);

  if (loading || !schedule) {
    return <LoadingState />;
  }

  const todayName = getTodayName();
  const today = getTodaySchedule(schedule.days);
  const upcoming = getUpcomingClass(schedule.days);

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Today</Text>
        <Text style={styles.heading}>{todayName}</Text>
        <Text style={styles.subheading}>
          {today?.classes.length ? 'Your live class plan from Firestore.' : 'Upload a timetable to populate today's agenda.'}
        </Text>
      </View>

      <SectionCard
        title={upcoming ? `Next up: ${upcoming.course}` : 'No upcoming classes'}
        subtitle={
          upcoming
            ? `${upcoming.startTime} - ${upcoming.endTime} at ${upcoming.location || 'TBA'}`
            : 'Your next class will appear here once a schedule is uploaded.'
        }
      >
        {upcoming ? <ClassCard item={upcoming} accent={colors.success} /> : <EmptyState title="All clear" message="There are no remaining classes scheduled for today." />}
      </SectionCard>

      <SectionCard
        title="Today's classes"
        subtitle="Classes are sorted by start time and update live as your schedule document changes."
      >
        {today?.classes.length ? (
          sortClasses(today.classes).map((item) => <ClassCard item={item} key={item.id} />)
        ) : (
          <EmptyState
            title="Nothing scheduled"
            message="Use the Upload tab to scan your weekly timetable and store it in Firestore."
          />
        )}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.xs,
  },
  kicker: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  heading: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
  subheading: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
});
