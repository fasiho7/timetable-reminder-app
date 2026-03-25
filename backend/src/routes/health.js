const express = require("express");

const { getFirebaseStatus } = require("../firebaseAdmin");
const { getVisionStatus } = require("../services/visionService");

const router = express.Router();

router.get("/", (_request, response) => {
  response.json({
    ok: true,
    service: "classalert-backend",
    timestamp: new Date().toISOString(),
    services: {
      firebase: getFirebaseStatus(),
      vision: getVisionStatus()
    }
  });
});

module.exports = router;
