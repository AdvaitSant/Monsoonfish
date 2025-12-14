import { useState } from "react";
import "./AdminDashboard.css";

export default function ApplicantDetail({ entry, onClose, onUpdate }) {
  const [finalStatus, setFinalStatus] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const submitOverride = async () => {
    if (!finalStatus) return;
    if (!window.confirm(`Change final status to "${finalStatus}"?`)) return;

    try {
      setSaving(true);

      const res = await fetch("http://localhost:5000/api/admin/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: entry.id,
          final_status: finalStatus,
          note
        })
      });

      const data = await res.json();

      if (!data.success) {
        alert("Failed to update status");
        return;
      }

      onUpdate({
        ...entry,
        admin_override: data.admin_override
      });
    } catch (err) {
      console.error("Override failed", err);
    } finally {
      setSaving(false);
    }
  };

  const evaluation = entry.system_evaluation;

  return (
    <div className="detail-panel">
      <h2>{entry.applicant.name}</h2>

      {/* Applicant Info */}
      <section>
        <h4>Applicant Info</h4>
        <p>Age: {entry.applicant.age}</p>
        <p>Relationship: {entry.applicant.relationship}</p>
        <p>Dietary preference: {entry.applicant.dietaryPreference}</p>

        {entry.applicant.allergies && (
          <p>Allergies: {entry.applicant.allergies}</p>
        )}

        <p>Email: {entry.applicant.email}</p>
        <p>Phone: {entry.applicant.phone}</p>
      </section>

      {/* Responses */}
      <section>
        <h4>Responses</h4>

        <p><strong>Flavor & Familiarity</strong></p>
        <p>{entry.applicant.flavorPrompt}</p>

        <p><strong>Ordinary Re-seen</strong></p>
        <p>{entry.applicant.ordinaryPrompt}</p>
      </section>

      {/* AI Evaluation */}
      <section>
        <h4>System Evaluation</h4>

        {evaluation?.type === "evaluation" ? (
          <>
            <p>Compatibility score: {evaluation.compatibility_score}</p>

            <p>
              <strong>Abstraction:</strong>{" "}
              {evaluation.signals?.abstraction_ability}
            </p>
            <p>
              <strong>Reinterpretation:</strong>{" "}
              {evaluation.signals?.reinterpretation_openness}
            </p>
            <p>
              <strong>Reasoning:</strong>{" "}
              {evaluation.signals?.reasoning_strength}
            </p>

            <p>
              <strong>Strength:</strong>{" "}
              {evaluation.model_observations?.notable_strength}
            </p>
            <p>
              <strong>Tension:</strong>{" "}
              {evaluation.model_observations?.notable_tension}
            </p>
          </>
        ) : (
          <p>— Not evaluated (system constraint)</p>
        )}
      </section>

      {/* Override */}
      <section>
        <h4>Admin Override</h4>

        {entry.admin_override && (
          <p>
            Current override:{" "}
            <strong>{entry.admin_override.final_status}</strong>
          </p>
        )}

        <select
          value={finalStatus}
          onChange={e => setFinalStatus(e.target.value)}
        >
          <option value="">Set final status</option>
          <option value="ACCEPT">Accept</option>
          <option value="REJECT">Reject</option>
          <option value="HOLD">Hold</option>
        </select>

        <textarea
          placeholder="Internal note (optional)"
          value={note}
          onChange={e => setNote(e.target.value)}
        />

        <button onClick={submitOverride} disabled={saving}>
          {saving ? "Saving..." : "Confirm override"}
        </button>
      </section>

      <button onClick={onClose}>Close</button>
    </div>
  );
}
