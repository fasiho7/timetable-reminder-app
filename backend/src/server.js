require("dotenv").config();

const cors = require("cors");
const express = require("express");

const deviceRoutes = require("./routes/devices");
const healthRoutes = require("./routes/health");
const ocrRoutes = require("./routes/ocr");
const { startReminderScheduler } = require("./services/reminderScheduler");

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(
  cors({
    origin: true
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/health", healthRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/ocr", ocrRoutes);

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({
    error: error.message || "Internal server error."
  });
});

app.listen(port, () => {
  console.log(`ClassAlert backend listening on port ${port}`);
  startReminderScheduler();
});
