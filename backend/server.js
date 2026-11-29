import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import multer from "multer";

dotenv.config();
const app = express();
const port = process.env.PORT || 5000;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

app.use(cors({ origin: process.env.FRONTEND_ORIGIN?.split(",") || true }));
app.use(express.json());

const crops = [
  { name: "Wheat", season: "Rabi", soil: "Loamy, well-drained", water: "Moderate", note: "Avoid waterlogging; monitor rust." },
  { name: "Rice", season: "Kharif", soil: "Clayey, water-retentive", water: "High", note: "Maintain suitable field water and monitor pests." },
  { name: "Soybean", season: "Kharif", soil: "Well-drained loam", water: "Moderate", note: "Avoid standing water and inspect leaves regularly." },
  { name: "Tomato", season: "All seasons (region-dependent)", soil: "Well-drained fertile loam", water: "Regular", note: "Use staking and avoid wetting foliage late in the day." },
  { name: "Chickpea", season: "Rabi", soil: "Well-drained loam", water: "Low to moderate", note: "Avoid excess irrigation during flowering." }
];

let Detection;
try {
  const schema = new mongoose.Schema({
    filename: String, crop: String, disease: String, confidence: Number, mode: String,
    createdAt: { type: Date, default: Date.now }
  });
  Detection = mongoose.model("Detection", schema);
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
  } else console.log("MONGODB_URI not set: running without persistent database");
} catch (e) {
  console.error("MongoDB connection/model issue:", e.message);
}

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "Smart Krishi API" }));
app.get("/api/crops", (_req, res) => res.json(crops));

app.post("/api/recommendations", (req, res) => {
  const { crop = "Tomato", soil = "Loamy", season = "Kharif" } = req.body || {};
  const cropInfo = crops.find(c => c.name.toLowerCase() === String(crop).toLowerCase()) || crops[0];
  res.json({
    crop: cropInfo.name, season, soil,
    recommendations: [
      `Check soil moisture before irrigation; ${cropInfo.water.toLowerCase()} water is generally indicated.`,
      "Inspect the crop twice a week for unusual spots, insects, or wilting.",
      "Remove heavily affected plant material where appropriate and seek local agricultural guidance.",
      cropInfo.note
    ],
    disclaimer: "General educational guidance only. Confirm decisions with a local agriculture officer or qualified agronomist."
  });
});

app.post("/api/detect", upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Please upload a plant image." });
  try {
    const form = new FormData();
    form.append("image", new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname);
    const aiUrl = (process.env.AI_SERVICE_URL || "http://localhost:5001").replace(/\/$/, "");
    const response = await fetch(`${aiUrl}/predict`, { method: "POST", body: form });
    if (!response.ok) throw new Error(`AI service returned ${response.status}`);
    const result = await response.json();
    if (Detection && mongoose.connection.readyState === 1) {
      await Detection.create({ filename: req.file.originalname, ...result });
    }
    res.json({ ...result, filename: req.file.originalname });
  } catch (error) {
    res.status(502).json({ error: "Could not reach the AI service.", detail: error.message });
  }
});

app.get("/api/history", async (_req, res) => {
  if (!Detection || mongoose.connection.readyState !== 1) return res.json([]);
  const rows = await Detection.find().sort({ createdAt: -1 }).limit(10).lean();
  res.json(rows);
});

app.listen(port, () => console.log(`API running at http://localhost:${port}`));
