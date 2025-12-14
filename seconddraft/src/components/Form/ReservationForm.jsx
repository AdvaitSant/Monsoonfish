import { useState } from "react";
import "./ReservationForm.css";

export default function ReservationForm({ onClose }) {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    age: "",
    relationship: "",
    cities: ["", ""],
    bucketPlace: "",
    flavorPrompt: "",
    ordinaryPrompt: "",
    dietaryPreference: "",
    allergies: "",
    email: "",
    phone: ""
  });

  const isComplete =
    form.name &&
    form.age &&
    form.relationship &&
    form.cities[0] &&
    form.bucketPlace &&
    form.flavorPrompt &&
    form.ordinaryPrompt &&
    form.dietaryPreference &&
    form.email &&
    form.phone;

  const update = (key, value) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const updateCity = (i, value) => {
    const next = [...form.cities];
    next[i] = value;
    update("cities", next);
  };

  /* ---------------- WAITING STATE ---------------- */

  if (loading) {
    return (
      <div className="form-step response-state">
        <p className="note">
          We’re reading this carefully.
          <br />
          Please give us a moment.
        </p>
      </div>
    );
  }

  /* ---------------- RESPONSE STATE ---------------- */

  if (submitted && result) {

    if (result.type === "constraint") {
      return (
        <div className="form-step response-state">
          <h2>About this experience</h2>
          <p className="note" style={{ whiteSpace: "pre-line" }}>
            {result.message}
          </p>
          <button onClick={onClose}>Close</button>
        </div>
      );
    }

    const score = result.compatibility_score ?? 50;
    const aligned = score >= 60;

    return (
      <div className="form-step response-state">
        <h2>How this reads to us</h2>

        <p className="note">
          {aligned
            ? "Your ideas align with how this experience is shaped."
            : "This particular response may not align with the way this table is curated."}
        </p>

        <p className="note">
          This doesn’t reflect who you are. It’s simply how this particular
          response reads against the shape of this experience.
        </p>

        {!aligned && (
          <p className="note">
            If this feels off, or if you’d like us to read this again, you’re
            welcome to write to us at{" "}
            <strong>Seconddraft_faq@gmail.com</strong>.
          </p>
        )}

        <button onClick={onClose}>Close</button>
      </div>
    );
  }

  /* ---------------- FORM STEPS ---------------- */

  return (
    <div className="form-step">

      {/* STEP 1 */}
      {step === 1 && (
        <>
          <h2>Before anything else.</h2>
          <input
            placeholder="Name"
            value={form.name}
            onChange={e => update("name", e.target.value)}
          />
          <input
            type="number"
            placeholder="Age"
            value={form.age}
            onChange={e => update("age", e.target.value)}
          />
          <select
            value={form.relationship}
            onChange={e => update("relationship", e.target.value)}
          >
            <option value="">Relationship status</option>
            <option value="single">Single</option>
            <option value="with_someone">Currently with someone</option>
          </select>

          <button onClick={() => setStep(2)}>Continue</button>
        </>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <>
          <h2>A little context.</h2>

          <input
            placeholder="City where you spent most of your life"
            value={form.cities[0]}
            onChange={e => updateCity(0, e.target.value)}
          />

          {form.cities[0] && (
            <input
              placeholder="Another city (optional)"
              value={form.cities[1]}
              onChange={e => updateCity(1, e.target.value)}
            />
          )}

          <input
            placeholder="One place you'd like to go someday"
            value={form.bucketPlace}
            onChange={e => update("bucketPlace", e.target.value)}
          />

          {/* Dietary preference */}
          <select
            value={form.dietaryPreference}
            onChange={e => update("dietaryPreference", e.target.value)}
          >
            <option value="">Dietary preference</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="eggetarian">Eggetarian</option>
            <option value="non_vegetarian">Non-vegetarian</option>
          </select>

          {/* Allergies */}
          <textarea
            placeholder="Any allergies or ingredients to avoid? (optional)"
            value={form.allergies}
            onChange={e => update("allergies", e.target.value)}
          />

          <button onClick={() => setStep(3)}>Go on</button>
        </>
      )}

      {step === 3 && (
  <>
    <h2>Take a moment.</h2>

    <p className="question">
      Name a flavor you associate with familiarity — and tell us why it feels
      that way to you.
    </p>

    <textarea
      value={form.flavorPrompt}
      onChange={e => update("flavorPrompt", e.target.value)}
    />

    <button onClick={() => setStep(4)}>Continue</button>
  </>
)}


      {/* STEP 4 */}
      {step === 4 && (

  <>

  <h2>One more to tickle your brain.</h2>
    <p className="question">
      Second Draft looks at the ordinary twice. Before you come in — what
      ordinary thing do you see differently?
    </p>

    <textarea
      value={form.ordinaryPrompt}
      onChange={e => update("ordinaryPrompt", e.target.value)}
    />

    <button onClick={() => setStep(5)}>That’s enough</button>
  </>
)}


      {/* STEP 5 */}
      {step === 5 && (
        <>
          <p><em>That’s enough for now.</em></p>
          <button onClick={() => setStep(6)}>Continue</button>
        </>
      )}

      {/* STEP 6 */}
      {step === 6 && (
        <>
          <h2>If you'd like to hear back.</h2>
          <input
            placeholder="Email"
            value={form.email}
            onChange={e => update("email", e.target.value)}
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={e => update("phone", e.target.value)}
          />

          <button
            disabled={!isComplete}
            onClick={async () => {
              if (!isComplete) return;

              try {
                setLoading(true);

                const response = await fetch("http://localhost:5000/api/submit", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...form,
                    age: Number(form.age)
                  })
                });

                const data = await response.json();
                setResult(data);
                setSubmitted(true);
              } catch (err) {
                console.error("Submission failed:", err);
              } finally {
                setLoading(false);
              }
            }}
          >
            Send this through
          </button>

          {!isComplete && (
            <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              We’ll need all fields completed to confirm a spot.
            </p>
          )}
        </>
      )}
    </div>
  );
}
