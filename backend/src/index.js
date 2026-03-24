require('dotenv').config();

const express = require('express');
const cors = require('cors');

const { errorHandler } = require('./middleware/errorHandler');
const { deviceRouter } = require('./routes/devices');
const { timetableRouter } = require('./routes/timetable');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'classalert-backend' });
});

app.use('/api/devices', deviceRouter);
app.use('/api/timetable', timetableRouter);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`ClassAlert backend listening on http://localhost:${port}`);
});
