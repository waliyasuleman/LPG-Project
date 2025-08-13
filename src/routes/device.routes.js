const express = require("express");
const router = express.Router();
const deviceController = require("../controllers/device.controller");

router.post("/admin/device", deviceController.addDevice);
router.get("/admin/devices", deviceController.getAllDevices);
router.delete("/admin/device/:deviceId", deviceController.deleteDevice);
router.get("/admin/device/:deviceId", deviceController.getDeviceById); 

module.exports = router;
