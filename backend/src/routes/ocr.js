const express = require("express");
const multer = require("multer");

const { admin, getFirebaseStatus, getFirestore } = require("../firebaseAdmin");
const { requireAuth } = require("../middleware/auth");
const { buildEmptyWeeklySchedule, parseTimetable } = require("../services/timetableParser");
const { extractTimetableText, getVisionStatus } = require("../services/visionService");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

function createFallbackOcrResponse(reason) {
  return {
    rawText: "",
    weeklySchedule: buildEmptyWeeklySchedule(),
    flatClasses: [],
    persisted: false,
    mode: "degraded",
    warning: reason
  };
}

router.post("/timetable", requireAuth, upload.single("image"), async (request, response, next) => {
  try {
    if (!request.file) {
      return response.status(400).json({ error: "Timetable image is required." });
    }

    const rawText = await extractTimetableText(request.file.buffer);

    if (!rawText) {
      const visionStatus = getVisionStatus();

      if (!visionStatus.ready) {
        return response.json(createFallbackOcrResponse(visionStatus.reason));
      }

      return response.status(422).json({ error: "No text could be extracted from the image." });
    }

    const { weeklySchedule, flatClasses } = parseTimetable(rawText);
    const reminderMinutes = Number(request.body.reminderMinutes) || 15;
    const db = getFirestore();
    const firebaseStatus = getFirebaseStatus();
    let persisted = false;

    if (db) {
      await db.collection("users").doc(request.user.uid).set(
        {
          timezone: request.body.timezone || "UTC",
          reminderMinutes,
          notificationsEnabled: true,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      );

      await db.collection("schedules").doc(request.user.uid).set({
        uid: request.user.uid,
        email: request.user.email || null,
        imageUrl: request.body.imageUrl || "",
        rawText,
        weeklySchedule,
        flatClasses,
        updatedAt: new Date().toISOString()
      });

      persisted = true;
    }

    return response.json({
      rawText,
      weeklySchedule,
      flatClasses,
      persisted,
      warning: persisted ? undefined : firebaseStatus.reason
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
