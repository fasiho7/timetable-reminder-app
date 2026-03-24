const express = require('express');
const multer = require('multer');

const { parseTimetableFromImage } = require('../services/timetableParser');

const timetableRouter = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

timetableRouter.post('/parse', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image file is required.' });
    }

    const result = await parseTimetableFromImage(req.file.buffer);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = { timetableRouter };
