const { app } = require("./app");
const { startReminderScheduler } = require("./services/reminderScheduler");

const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  console.log(`ClassAlert backend listening on http://localhost:${port}`);

  if (!process.env.VERCEL) {
    startReminderScheduler();
  }
});
