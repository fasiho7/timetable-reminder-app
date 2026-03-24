const express = require('express');

const { getFirestore } = require('../services/firebaseAdmin');

const deviceRouter = express.Router();

deviceRouter.post('/register', async (req, res, next) => {
  try {
    const { uid, token, platform, reminderMinutes } = req.body;

    if (!uid || !token) {
      return res.status(400).json({ message: 'uid and token are required.' });
    }

    const db = getFirestore();
    await db.collection('users').doc(uid).set(
      {
        deviceToken: token,
        devicePlatform: platform || 'unknown',
        reminderMinutes: reminderMinutes || 15,
        notificationsEnabled: true,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = { deviceRouter };
