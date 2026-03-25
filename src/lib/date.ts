import { dayOrder } from "../constants/theme";
import { ClassItem, DayName } from "../types";

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function sortClasses(classes: ClassItem[]) {
  return [...classes].sort((first, second) => toMinutes(first.startTime) - toMinutes(second.startTime));
}

export function getTodayName(): DayName {
  const day = new Intl.DateTimeFormat("en-US", {
    weekday: "long"
  }).format(new Date()) as DayName;

  return day;
}

export function formatLastUpdated(value?: string) {
  if (!value) {
    return "Never";
  }

  const date = new Date(value);
  return date.toLocaleString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export function orderedDays() {
  return [...dayOrder] as DayName[];
}
