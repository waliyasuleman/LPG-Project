const connectToMongo = require("../config/db");
const bcrypt = require("bcrypt");
const moment = require("moment-timezone");

exports.addDevice = async (req, res) => {
  const { deviceId, password, deviceName } = req.body;

  if (!deviceId || !password || !deviceName) {
    return res.status(400).send("Missing deviceId, password, or deviceName");
  }

  const db = await connectToMongo();

  const existingDevice = await db.collection("devices").findOne({ deviceId });
  if (existingDevice) return res.status(400).send("Device ID already exists");

  const hashedPassword = await bcrypt.hash(password, 10);

  const newDevice = {
    deviceId,
    password: hashedPassword,
    deviceName,
    createdAt: moment().tz("Asia/Karachi").format(),
  };

  await db.collection("devices").insertOne(newDevice);
  res.json({ success: true, device: newDevice });
};

exports.getAllDevices = async (req, res) => {
  const db = await connectToMongo();
  const devices = await db.collection("devices").find().toArray();
  res.json(devices);
};

exports.deleteDevice = async (req, res) => {
  const { deviceId } = req.params;
  const db = await connectToMongo();

  // Sanitize collection name (same as used in save/get)
  const safeDeviceId = deviceId.replace(/[^a-zA-Z0-9_-]/g, "");
  const collectionName = `${safeDeviceId}`;

  // Delete device
  await db.collection("devices").deleteOne({ deviceId });

  // Drop the associated collection for the device
  const collections = await db.listCollections({ name: collectionName }).toArray();
  if (collections.length > 0) {
    await db.collection(collectionName).drop();
  }

  res.json({ success: true });
};

// exports.getDeviceById = async (req, res) => {
//   const { deviceId } = req.params;
//   const db = await connectToMongo();

//   try {
//     const device = await db.collection("devices").findOne({ deviceId });

//     if (!device) {
//       return res.status(404).json({ error: "Device not found" });
//     }

//     res.json(device);
//   } catch (error) {
//     console.error("Error fetching device:", error);
//     res.status(500).json({ error: "Failed to fetch device" });
//   }
// };


// controllers/device.controller.js
exports.getDeviceById = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const db = await connectToMongo();

    // Find device without password
    const device = await db.collection("devices").findOne(
      { deviceId },
      { projection: { password: 0 } }
    );

    if (!device) {
      return res.status(404).json({ message: "Device not found" });
    }

    // Fetch latest reading from its collection
    const safeDeviceId = deviceId.replace(/[^a-zA-Z0-9_-]/g, "");
    const readingsCollection = db.collection(`${safeDeviceId}`);

    const latestReading = await readingsCollection
      .find({})
      .sort({ timestamp: -1 })
      .limit(1)
      .toArray();

    res.json({
      ...device,
      latestReading: latestReading[0] || null
    });

  } catch (error) {
    console.error("Error fetching device:", error);
    res.status(500).json({ error: "Failed to fetch device" });
  }
};
