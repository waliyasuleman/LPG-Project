const connectToMongo = require("../config/db");
const bcrypt = require("bcrypt");

exports.login = async (req, res) => {
  const { deviceId, password } = req.body;

  const db = await connectToMongo();
  const device = await db.collection("devices").findOne({ deviceId });

  if (!device || !(await bcrypt.compare(password, device.password))) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  res.json({ success: true, deviceName: device.deviceName });
};
