import { ClassItem, DaySchedule, WEEK_DAYS, Weekday } from '../types/schedule';

const dayMap: Record<number, Weekday> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

export function getTodayName(date = new Date()): Weekday {
  return dayMap[date.getDay()];
}

export function sortClasses(classes: ClassItem[]) {
  return [...classes].sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function getTodaySchedule(days: DaySchedule[], date = new Date()) {
  return days.find((day) => day.day === getTodayName(date));
}

export function getUpcomingClass(days: DaySchedule[], date = new Date()) {
  const today = getTodaySchedule(days, date);
  if (!today) {
    return null;
  }

  const now = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  return sortClasses(today.classes).find((item) => item.endTime >= now) ?? null;
}

export function buildEmptyWeek(): DaySchedule[] {
  return WEEK_DAYS.map((day) => ({ day, classes: [] }));
}