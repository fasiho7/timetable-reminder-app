const express = require("express");

const router = express.Router();

router.get("/", (_request, response) => {
  response.json({
    ok: true,
    service: "classalert-backend",
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
