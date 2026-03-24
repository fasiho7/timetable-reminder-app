const express = require("express");
const multer = require("multer");

const { admin, db } = require("../firebaseAdmin");
const { requireAuth } = require("../middleware/auth");
const { parseTimetable } = require("../services/timetableParser");
const { extractTimetableText } = require("../services/visionService");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

router.post("/timetable", requireAuth, upload.single("image"), async (request, response) => {
  if (!request.file) {
    return response.status(400).json({ error: "Timetable image is required." });
  }

  const rawText = await extractTimetableText(request.file.buffer);

  if (!rawText) {
    return response.status(422).json({ error: "No text could be extracted from the image." });
  }

  const { weeklySchedule, flatClasses } = parseTimetable(rawText);

  await db.collection("users").doc(request.user.uid).set(
    {
      timezone: request.body.timezone || "UTC",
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

  return response.json({
    rawText,
    weeklySchedule,
    flatClasses
  });
});

module.exports = router;
