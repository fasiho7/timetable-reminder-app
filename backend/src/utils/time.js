const { DateTime } = require("luxon");

function getDateForDay(dayName, timezone, now = DateTime.now().setZone(timezone)) {
  const targetWeekday = DateTime.fromFormat(dayName, "cccc", { zone: timezone }).weekday;
  const daysUntil = (targetWeekday - now.weekday + 7) % 7;
  return now.plus({ days: daysUntil }).startOf("day");
}

function getReminderMoment(classItem, timezone, leadMinutes, now = DateTime.now().setZone(timezone)) {
  const classDate = getDateForDay(classItem.day, timezone, now);
  const [hours, minutes] = classItem.startTime.split(":").map(Number);

  return classDate.set({ hour: hours, minute: minutes }).minus({ minutes: leadMinutes });
}

module.exports = {
  getReminderMoment
};
