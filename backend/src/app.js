require("dotenv").config();

const cors = require("cors");
const express = require("express");

const { errorHandler } = require("./middleware/errorHandler");
const healthRoutes = require("./routes/health");
const { deviceRouter } = require("./routes/devices");
const ocrRoutes = require("./routes/ocr");
const { reminderRouter } = require("./routes/reminders");

const app = express();

app.use(
  cors({
    origin: true
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({
    ok: true,
    service: "classalert-backend",
    message: "Use /health or /api/* routes."
  });
});

app.use("/health", healthRoutes);
app.use("/api/devices", deviceRouter);
app.use("/api/ocr", ocrRoutes);
app.use("/api/reminders", reminderRouter);

app.use(errorHandler);

module.exports = { app };
