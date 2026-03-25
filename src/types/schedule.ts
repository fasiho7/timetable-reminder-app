export type Weekday =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type ClassItem = {
  id: string;
  course: string;
  location: string;
  instructor?: string;
  startTime: string;
  endTime: string;
  notes?: string;
};

export type DaySchedule = {
  day: Weekday;
  classes: ClassItem[];
};

export type ScheduleDocument = {
  uid: string;
  days: DaySchedule[];
  weeklySchedule?: Record<Weekday, import('../types').ClassItem[]>;
  sourceImageUrl?: string;
  sourceFilePath?: string;
  updatedAt?: string;
};

export type ReminderSettings = {
  reminderMinutes: 15 | 30 | 60;
  notificationsEnabled: boolean;
};

export const WEEK_DAYS: Weekday[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
