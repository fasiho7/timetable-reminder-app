const vision = require('@google-cloud/vision');

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const defaultSettings = {
  reminderMinutes: 15,
  notificationsEnabled: true,
};

let visionClient;

function getVisionClient() {
  if (!visionClient) {
    visionClient = new vision.ImageAnnotatorClient();
  }

  return visionClient;
}

function normalizeDay(value) {
  const lookup = value.trim().toLowerCase().slice(0, 3);
  const match = WEEK_DAYS.find((day) => day.toLowerCase().startsWith(lookup));
  return match || null;
}

function parseScheduleFromText(text) {
  const dayMap = Object.fromEntries(WEEK_DAYS.map((day) => [day, { day, classes: [] }]));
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

    dayMap[day].classes.push({
      id: `${day}-${index}`,
      startTime: match[2].padStart(5, '0'),
      endTime: match[3].padStart(5, '0'),
      course: match[4].trim(),
      location: match[5]?.trim() || 'TBA',
      instructor: match[6]?.trim() || undefined,
    });
  });

  return WEEK_DAYS.map((day) => dayMap[day]);
}

async function extractTextFromImage(buffer) {
  const [result] = await getVisionClient().textDetection({ image: { content: buffer } });
  return result.fullTextAnnotation?.text || result.textAnnotations?.[0]?.description || '';
}

async function parseTimetableFromImage(buffer) {
  const extractedText = await extractTextFromImage(buffer);
  if (!extractedText) {
    const error = new Error('No timetable text could be extracted from the uploaded image.');
    error.statusCode = 422;
    throw error;
  }

  const days = parseScheduleFromText(extractedText);

  return {
    extractedText,
    schedule: { days },
    settings: defaultSettings,
  };
}

module.exports = {
  parseTimetableFromImage,
};
