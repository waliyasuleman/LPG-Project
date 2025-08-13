const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Serve public HTML
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public/admin.html"));
});

// Routes
app.use("/api", require("./src/routes/device.routes"));
app.use("/api", require("./src/routes/reading.routes"));
app.use("/api", require("./src/routes/auth.routes"));

module.exports = app;
