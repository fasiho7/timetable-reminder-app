const cron = require("node-cron");
const { DateTime } = require("luxon");

const { getFirebaseStatus, getFirestore, getMessaging } = require("../firebaseAdmin");
const { getReminderMoment } = require("../utils/time");

function createReminderId(uid, classItem, leadMinutes, dateLabel) {
  const subjectSlug = classItem.subject.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `${uid}_${dateLabel}_${classItem.startTime}_${leadMinutes}_${subjectSlug}`;
}

async function sendDueReminders() {
  const db = getFirestore();
  const messaging = getMessaging();

  if (!db || !messaging) {
    return {
      skipped: true,
      reason: getFirebaseStatus().reason
    };
  }

  const schedulesSnapshot = await db.collection("schedules").get();
  let deliveredCount = 0;

  for (const scheduleDoc of schedulesSnapshot.docs) {
    const uid = scheduleDoc.id;
    const schedule = scheduleDoc.data();
    const userSnapshot = await db.collection("users").doc(uid).get();

    if (!userSnapshot.exists) {
      continue;
    }

    const userData = userSnapshot.data();
    const timezone = userData.timezone || "UTC";
    const leadMinutes = Number(userData.reminderMinutes ?? userData.notificationLeadTime ?? 15);
    const now = DateTime.now().setZone(timezone);
    const todayName = now.toFormat("cccc");
    const todaysClasses = schedule.weeklySchedule?.[todayName] || [];

    if (!todaysClasses.length) {
      continue;
    }

    const tokensSnapshot = await db.collection("users").doc(uid).collection("deviceTokens").get();
    const tokens = tokensSnapshot.docs.map((doc) => doc.id).filter(Boolean);

    if (!tokens.length) {
      continue;
    }

    for (const classItem of todaysClasses) {
      const reminderMoment = getReminderMoment(classItem, timezone, leadMinutes, now);
      const minutesDifference = Math.abs(reminderMoment.diff(now, "minutes").minutes);
      const isDue = reminderMoment.hasSame(now, "minute") || minutesDifference < 1;

      if (!isDue) {
        continue;
      }

      const reminderId = createReminderId(uid, classItem, leadMinutes, now.toISODate());
      const reminderDoc = db.collection("reminderDeliveries").doc(reminderId);
      const reminderSnapshot = await reminderDoc.get();

      if (reminderSnapshot.exists) {
        continue;
      }

      await messaging.sendEachForMulticast({
        tokens,
        notification: {
          title: `${classItem.subject} starts in ${leadMinutes} minutes`,
          body: classItem.room ? `${classItem.timeLabel} in ${classItem.room}` : `${classItem.timeLabel}`
        },
        data: {
          subject: classItem.subject,
          room: classItem.room || "",
          day: classItem.day,
          startTime: classItem.startTime,
          leadMinutes: String(leadMinutes)
        },
        android: {
          priority: "high",
          notification: {
            channelId: "class-reminders"
          }
        }
      });

      await reminderDoc.set({
        uid,
        classItem,
        leadMinutes,
        sentAt: new Date().toISOString()
      });

      deliveredCount += 1;
    }
  }

  return {
    skipped: false,
    deliveredCount
  };
}

function startReminderScheduler() {
  if (!getFirestore() || !getMessaging()) {
    console.warn("Reminder scheduler disabled because Firebase credentials are not configured.");
    return null;
  }

  cron.schedule("* * * * *", async () => {
    try {
      await sendDueReminders();
    } catch (error) {
      console.error("Reminder scheduler failed", error);
    }
  });
}

module.exports = {
  sendDueReminders,
  startReminderScheduler
};
