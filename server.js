// Simple Express Server for FCM Token Endpoint
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// FCM Token Endpoint
app.post("/api/fcm-token", (req, res) => {
  const { token, platform, project } = req.body;

  console.log("\n📥 Received FCM Token:");
  console.log("- Token:", token);
  console.log("- Platform:", platform);
  console.log("- Project:", project);
  console.log("- Time:", new Date().toISOString());
  console.log("");

  // Here you can save the token to your database
  // For now, we'll just return a success response

  res.json({
    success: true,
    message: "Token received successfully",
    token: token,
    platform: platform,
    project: project,
    timestamp: new Date().toISOString(),
  });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on http://127.0.0.1:${PORT}`);
  console.log(`📡 FCM Token endpoint: http://127.0.0.1:${PORT}/api/fcm-token`);
  console.log(`💚 Health check: http://127.0.0.1:${PORT}/api/health\n`);
});
