import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { ClassCard } from "../components/ClassCard";
import { EmptyState } from "../components/EmptyState";
import { Screen } from "../components/Screen";
import { theme } from "../constants/theme";
import { useSchedule } from "../hooks/useSchedule";
import { orderedDays, sortClasses } from "../lib/date";

export function ScheduleViewScreen() {
  const { schedule, loading } = useSchedule();

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Weekly Timetable</Text>
        <Text style={styles.subtitle}>
          Every parsed class is grouped by day and loaded directly from Firestore.
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator color={theme.colors.primary} size="large" />
      ) : !schedule ? (
        <EmptyState
          title="No timetable yet"
          description="Upload a timetable image and your full weekly view will appear here."
        />
      ) : (
        orderedDays().map((day) => {
          const classes = sortClasses(schedule.weeklySchedule?.[day] ?? []);

          return (
            <View key={day} style={styles.section}>
              <Text style={styles.day}>{day}</Text>
              {classes.length ? (
                classes.map((item) => (
                  <ClassCard key={`${item.day}-${item.startTime}-${item.subject}-${item.room}`} item={item} />
                ))
              ) : (
                <Text style={styles.emptyText}>No classes scheduled.</Text>
              )}
            </View>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: theme.spacing(1)
  },
  title: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: "800"
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 24
  },
  section: {
    gap: theme.spacing(1.5)
  },
  day: {
    color: theme.colors.accent,
    fontSize: 22,
    fontWeight: "800"
  },
  emptyText: {
    color: theme.colors.textMuted,
    fontSize: 14
  }
});
