const express = require("express");

const { requireAuth } = require("../middleware/auth");
const { getFirebaseStatus, getFirestore } = require("../services/firebaseAdmin");

const deviceRouter = express.Router();

deviceRouter.post("/register", requireAuth, async (req, res, next) => {
  try {
    const { token, platform, reminderMinutes } = req.body;
    const uid = req.user?.uid;

    if (!uid || !token) {
      return res.status(400).json({ message: "Authenticated uid and token are required." });
    }

    const db = getFirestore();
    const timestamp = new Date().toISOString();

    if (!db) {
      return res.json({
        ok: true,
        persisted: false,
        mode: "degraded",
        warning: getFirebaseStatus().reason
      });
    }

    await db.collection("users").doc(uid).set(
      {
        deviceToken: token,
        devicePlatform: platform || "unknown",
        reminderMinutes: Number(reminderMinutes) || 15,
        notificationsEnabled: true,
        updatedAt: timestamp
      },
      { merge: true }
    );

    await db.collection("users").doc(uid).collection("deviceTokens").doc(token).set(
      {
        platform: platform || "unknown",
        updatedAt: timestamp
      },
      { merge: true }
    );

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = { deviceRouter };
