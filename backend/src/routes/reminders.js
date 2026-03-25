const express = require("express");

const { sendDueReminders } = require("../services/reminderScheduler");

const reminderRouter = express.Router();

function isAuthorizedCronRequest(request) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return true;
  }

  return request.get("authorization") === `Bearer ${cronSecret}`;
}

async function handleRunReminders(request, response, next) {
  try {
    if (!isAuthorizedCronRequest(request)) {
      return response.status(401).json({
        error: "Unauthorized."
      });
    }

    const result = await sendDueReminders();

    return response.json({
      ok: true,
      message: result.skipped ? "Reminder delivery run skipped." : "Reminder delivery run completed.",
      ...result
    });
  } catch (error) {
    return next(error);
  }
}

reminderRouter.get("/run", handleRunReminders);
reminderRouter.post("/run", handleRunReminders);

module.exports = {
  reminderRouter
};
