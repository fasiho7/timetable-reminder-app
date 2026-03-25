const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const defaultSettings = {
  reminderMinutes: 15,
  notificationsEnabled: true
};

function normalizeDay(value) {
  const lookup = value.trim().toLowerCase().slice(0, 3);
  const match = WEEK_DAYS.find((day) => day.toLowerCase().startsWith(lookup));
  return match || null;
}

function buildEmptyWeeklySchedule() {
  return Object.fromEntries(WEEK_DAYS.map((day) => [day, []]));
}

function parseTimetable(text) {
  const weeklySchedule = buildEmptyWeeklySchedule();
  const flatClasses = [];
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const regex = /^(Monday|Mon|Tuesday|Tue|Wednesday|Wed|Thursday|Thu|Friday|Fri|Saturday|Sat|Sunday|Sun)\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\s+(.+?)(?:\s+@?\s+(Room\s+\w+|Lab\s+\w+|[A-Za-z0-9-]+))?(?:\s+\|\s+(.+))?$/i;

  lines.forEach((line, index) => {
    const match = line.match(regex);
    if (!match) {
      return;
    }

    const day = normalizeDay(match[1]);
    if (!day) {
      return;
    }

    const startTime = match[2].padStart(5, "0");
    const endTime = match[3].padStart(5, "0");
    const classItem = {
      id: `${day}-${index}`,
      day,
      subject: match[4].trim(),
      room: match[5]?.trim() || "TBA",
      startTime,
      endTime,
      timeLabel: `${startTime} - ${endTime}`,
      notes: match[6]?.trim() || undefined
    };

    weeklySchedule[day].push(classItem);
    flatClasses.push(classItem);
  });

  return {
    weeklySchedule,
    flatClasses
  };
}

async function parseTimetableFromImage(buffer) {
  const { extractTimetableText } = require("./visionService");
  const rawText = await extractTimetableText(buffer);

  if (!rawText) {
    const error = new Error("No timetable text could be extracted from the uploaded image.");
    error.statusCode = 422;
    throw error;
  }

  const { weeklySchedule, flatClasses } = parseTimetable(rawText);

  return {
    rawText,
    weeklySchedule,
    flatClasses,
    settings: defaultSettings
  };
}

module.exports = {
  buildEmptyWeeklySchedule,
  parseTimetable,
  parseTimetableFromImage
};
