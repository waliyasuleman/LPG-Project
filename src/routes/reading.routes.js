const express = require("express");
const router = express.Router();
const readingController = require("../controllers/reading.controller");

router.post("/loadcell/:deviceId", readingController.saveReading);
router.get("/loadcell/readings/:deviceId", readingController.getReadings);
router.get("/admin/latestreading", readingController.getLatestReadings);


module.exports = router;
