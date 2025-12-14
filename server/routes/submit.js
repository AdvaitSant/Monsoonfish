import express from "express";
import fs from "fs";
import path from "path";
import { evaluateResponses } from "../services/evaluator.js";

const router = express.Router();
const DATA_PATH = path.resolve("server/data/applicants.json");
const ACCEPT_THRESHOLD = 65;

function readData() {
  if (!fs.existsSync(DATA_PATH)) return [];
  return JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
}

function writeData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

router.post("/", async (req, res) => {
  try {
    const applicant = req.body;

    const baseEntry = {
      id: Date.now(),
      submittedAt: new Date().toISOString(),
      applicant,
      system_evaluation: null,
      admin_override: null
    };

    const data = readData();

    /* ---------- HARD CONSTRAINTS (NO AI) ---------- */

    if (applicant.age < 21 || applicant.age > 30) {
      baseEntry.system_evaluation = {
        type: "constraint",
        system_status: "CONSTRAINT_AGE",
        message: `
Second Draft is designed for guests between 21 and 30, simply because the conversations and pacing of the evening are shaped around that stage of life.

This isn’t a reflection on you — just a boundary of this particular table.
        `.trim()
      };

      data.push(baseEntry);
      writeData(data);

      return res.json({
        type: "constraint",
        constraint: "age",
        message: baseEntry.system_evaluation.message
      });
    }

    if (applicant.relationship !== "single") {
      baseEntry.system_evaluation = {
        type: "constraint",
        system_status: "CONSTRAINT_RELATIONSHIP",
        message: `
This series is currently curated for guests who are arriving on their own.

It allows us to shape the room and the evening with a specific kind of attention.

Other formats may open up later.
        `.trim()
      };

      data.push(baseEntry);
      writeData(data);

      return res.json({
        type: "constraint",
        constraint: "relationship",
        message: baseEntry.system_evaluation.message
      });
    }

    /* ---------- AI EVALUATION ---------- */

    const evaluation = await evaluateResponses(
      applicant.flavorPrompt,
      applicant.ordinaryPrompt
    );

    const system_status =
      evaluation.compatibility_score >= ACCEPT_THRESHOLD
        ? "ACCEPT"
        : "REJECT_AI";

    baseEntry.system_evaluation = {
      type: "evaluation",
      system_status,
      threshold: ACCEPT_THRESHOLD,
      ...evaluation
    };

    data.push(baseEntry);
    writeData(data);

    return res.json({
      type: "evaluation",
      compatibility_score: evaluation.compatibility_score
    });

  } catch (err) {
    console.error("Submission error:", err);

    return res.status(500).json({
      type: "error",
      message:
        "Something went wrong while reading this. Please try again later."
    });
  }
});

export default router;
