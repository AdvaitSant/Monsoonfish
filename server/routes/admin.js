import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

/* ---------- PATH RESOLUTION ---------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, "../data/applicants.json");

/* ---------- UTILITIES ---------- */
function readApplicants() {
  if (!fs.existsSync(DATA_PATH)) {
    console.error("Applicants file not found:", DATA_PATH);
    return [];
  }

  try {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to parse applicants.json", err);
    return [];
  }
}

function writeApplicants(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

/* ---------- ROUTES ---------- */

/**
 * GET /api/admin/applicants
 * Returns all applicants (admin dashboard)
 */
router.get("/applicants", (req, res) => {
  const data = readApplicants();
  res.json(data);
});

/**
 * POST /api/admin/override/:id
 * Admin overrides system decision
 */
router.post("/override/:id", (req, res) => {
  const { status, note } = req.body;
  const data = readApplicants();

  const index = data.findIndex(
    entry => String(entry.id) === String(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({ error: "Applicant not found" });
  }

  data[index].admin_override = {
    final_status: status,
    note: note || null,
    overriddenAt: new Date().toISOString(),
    overriddenBy: "admin"
  };

  writeApplicants(data);

  res.json({
    success: true,
    entry: data[index]
  });
});

export default router;
