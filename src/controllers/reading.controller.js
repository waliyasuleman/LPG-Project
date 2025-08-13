const connectToMongo = require("../config/db");
const bcrypt = require("bcrypt");
const moment = require("moment-timezone");

exports.saveReading = async (req, res) => {
  const { deviceId } = req.params;
  const {
    password,
    weight,
    percentage,
    capacityKg,
    availableGasKg,
    lastRefill
  } = req.body;

  if (!weight || !percentage || !password) {
    return res.status(400).send("Missing weight, percentage, or password");
  }

  const db = await connectToMongo();
  const device = await db.collection("devices").findOne({ deviceId });

  if (!device || !(await bcrypt.compare(password, device.password))) {
    return res.status(401).send("Invalid device credentials");
  }

  const safeDeviceId = deviceId.replace(/[^a-zA-Z0-9_-]/g, "");
  const collection = db.collection(`${safeDeviceId}`);
  console.log("Received body:", req.body);

  const newReading = {
    deviceId,
    weight: parseFloat(weight),
    percentage: parseFloat(percentage),
    capacityKg: capacityKg ? parseFloat(capacityKg) : device.capacityKg,
    availableGasKg: availableGasKg ? parseFloat(availableGasKg) : device.availableGasKg,
    lastRefill: lastRefill || device.lastRefill,
    timestamp: moment().tz("Asia/Karachi").format(),
  };

  await collection.insertOne(newReading);
  res.status(200).send("Weight reading stored successfully");
  console.log("Inserted Reading:", newReading);

};



exports.getReadings = async (req, res) => {
  const { deviceId } = req.params;
  const { password } = req.query;

  const db = await connectToMongo();
  const device = await db.collection("devices").findOne({ deviceId });

  if (!device || !(await bcrypt.compare(password, device.password))) {
    return res.status(401).send("Invalid device credentials");
  }

  const safeDeviceId = deviceId.replace(/[^a-zA-Z0-9_-]/g, "");
  const collection = db.collection(`${safeDeviceId}`);

  const readings = await collection
    .find({})
    .sort({ timestamp: -1 })
    .toArray();

  res.json(readings);
};





exports.getLatestReadings = async (req, res) => {
  try {
    const db = await connectToMongo();
    const devices = await db.collection("devices").find({}).toArray();

    const result = [];

    for (const device of devices) {
      const safeDeviceId = device.deviceId.replace(/[^a-zA-Z0-9_-]/g, "");
      const readingsCollection = db.collection(`${safeDeviceId}`);

      const latestReading = await readingsCollection
        .find({})
        .sort({ timestamp: -1 })
        .limit(1)
        .toArray();

      result.push({
        ...device,
        latestReading: latestReading[0] || null,
      });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching devices with readings:", error);
    res.status(500).json({ error: "Failed to load device readings" });
  }
};