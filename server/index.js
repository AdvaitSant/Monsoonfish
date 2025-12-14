import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import submitRoute from "./routes/submit.js";
import adminRoute from "./routes/admin.js";

dotenv.config();

const app = express();

/* ---------- MIDDLEWARE ---------- */
app.use(cors());
app.use(express.json());

/* ---------- ROUTES ---------- */
app.use("/api/submit", submitRoute);
app.use("/api/admin", adminRoute);

/* ---------- HEALTH CHECK ---------- */
app.get("/", (req, res) => {
  res.send("Second Draft server is running.");
});

/* ---------- START SERVER ---------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
