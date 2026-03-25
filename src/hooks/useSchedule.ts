import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';

import { db } from '../firebase/config';
import { buildEmptyWeek } from '../lib/datetime';
import { ClassItem as ModernClassItem, DayName, WeeklySchedule } from '../types';
import { DaySchedule, ScheduleDocument } from '../types/schedule';

function buildEmptyWeeklySchedule(): WeeklySchedule {
  return {
    Monday: [],
    Tuesday: [],
    Wednesday: [],
    Thursday: [],
    Friday: [],
    Saturday: [],
    Sunday: [],
  };
}

function toLegacyDays(weeklySchedule: WeeklySchedule): DaySchedule[] {
  return (Object.keys(weeklySchedule) as DayName[]).map((day) => ({
    day,
    classes: weeklySchedule[day].map((item, index) => ({
      id: `legacy-${day}-${index}-${item.startTime}`,
      course: item.subject,
      location: item.room,
      startTime: item.startTime,
      endTime: item.endTime,
      notes: item.timeLabel,
    })),
  }));
}

function toWeeklySchedule(days: DaySchedule[]): WeeklySchedule {
  const weeklySchedule = buildEmptyWeeklySchedule();

  days.forEach((daySchedule) => {
    weeklySchedule[daySchedule.day] = daySchedule.classes.map<ModernClassItem>((item) => ({
      day: daySchedule.day,
      subject: item.course,
      room: item.location,
      startTime: item.startTime,
      endTime: item.endTime,
      timeLabel: `${item.startTime} - ${item.endTime}`,
    }));
  });

  return weeklySchedule;
}

function normalizeSchedule(uid: string, value: any): ScheduleDocument {
  if (value?.weeklySchedule) {
    return {
      uid,
      ...value,
      days: toLegacyDays(value.weeklySchedule as WeeklySchedule),
      weeklySchedule: value.weeklySchedule as WeeklySchedule,
    };
  }

  if (value?.days) {
    return {
      uid,
      ...value,
      weeklySchedule: toWeeklySchedule(value.days as DaySchedule[]),
    };
  }

  return {
    uid,
    days: buildEmptyWeek(),
    weeklySchedule: buildEmptyWeeklySchedule(),
  };
}

export function useSchedule(uid?: string) {
  const [schedule, setSchedule] = useState<ScheduleDocument | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setSchedule(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'schedules', uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setSchedule(normalizeSchedule(uid, snapshot.data()));
        } else {
          setSchedule(normalizeSchedule(uid, null));
        }
        setLoading(false);
      },
      () => setLoading(false)
    );

    return unsubscribe;
  }, [uid]);

  return { schedule, loading };
}
