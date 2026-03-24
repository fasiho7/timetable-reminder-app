export type DayName =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface ClassItem {
  day: DayName;
  subject: string;
  room: string;
  startTime: string;
  endTime: string;
  timeLabel: string;
}

export type WeeklySchedule = Record<DayName, ClassItem[]>;

export interface ScheduleDocument {
  rawText: string;
  imageUrl: string;
  flatClasses: ClassItem[];
  weeklySchedule: WeeklySchedule;
  updatedAt?: string;
}

export interface UserSettings {
  notificationLeadTime: 15 | 30 | 60;
  timezone: string;
}

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  MainTabs: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Upload: undefined;
  Schedule: undefined;
  Settings: undefined;
};
