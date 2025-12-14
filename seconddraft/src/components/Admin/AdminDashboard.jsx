import { useEffect, useState } from "react";
import ApplicantDetail from "./ApplicantDetail";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [applicants, setApplicants] = useState([]);
  const [selected, setSelected] = useState(null);

  const [groupingActive, setGroupingActive] = useState(false);
  const [groupMembers, setGroupMembers] = useState([]);

  const [filters, setFilters] = useState({
    status: "",
    relationship: "",
    diet: "",
    minAge: "",
    maxAge: "",
    sortBy: ""
  });

  /* ---------- LOAD DATA ---------- */
  useEffect(() => {
    fetch("http://localhost:5000/api/admin/applicants")
      .then(res => res.json())
      .then(setApplicants)
      .catch(err => console.error("Failed to load applicants", err));
  }, []);

  /* ---------- HELPERS ---------- */

  const resolveFinalStatus = entry => {
    if (entry.admin_override?.status) {
      return entry.admin_override.status;
    }

    const sys = entry.system_evaluation?.system_status;
    if (sys === "ACCEPT_AI") return "ACCEPT";
    if (sys === "ACCEPT") return "ACCEPT";
    if (sys === "REJECT") return "REJECT";
    if (sys === "REJECT_AI") return "REJECT";
    if (sys === "CONSTRAINT_AGE") return "CONSTRAINT_AGE";
    if (sys === "CONSTRAINT_RELATIONSHIP") return "CONSTRAINT_RELATIONSHIP";

    return "—";
  };

  const getScore = entry =>
    entry.system_evaluation?.compatibility_score ?? null;

  /* ---------- ACCEPTED + SORTED (FOR GROUPING) ---------- */

  const acceptedSorted = applicants
    .filter(e => resolveFinalStatus(e) === "ACCEPT")
    .sort((a, b) => (getScore(b) ?? 0) - (getScore(a) ?? 0));

  const autoSuggested = acceptedSorted.slice(0, 6);

  /* ---------- FILTER + SORT (NORMAL MODE) ---------- */

  const visibleApplicants = applicants
    .filter(entry => {
      const status = resolveFinalStatus(entry);

      if (filters.status && status !== filters.status) return false;
      if (
        filters.relationship &&
        entry.applicant.relationship !== filters.relationship
      )
        return false;
      if (
        filters.diet &&
        entry.applicant.dietaryPreference !== filters.diet
      )
        return false;
      if (filters.minAge && entry.applicant.age < Number(filters.minAge))
        return false;
      if (filters.maxAge && entry.applicant.age > Number(filters.maxAge))
        return false;

      return true;
    })
    .sort((a, b) => {
      if (filters.sortBy === "name") {
        return a.applicant.name.localeCompare(b.applicant.name);
      }
      if (filters.sortBy === "score_desc") {
        return (getScore(b) ?? -1) - (getScore(a) ?? -1);
      }
      if (filters.sortBy === "score_asc") {
        return (getScore(a) ?? -1) - (getScore(b) ?? -1);
      }
      return 0;
    });

  /* ---------- GROUPING LOGIC ---------- */

  const addToGroup = entry => {
    if (groupMembers.length >= 6) return;
    if (groupMembers.find(e => e.id === entry.id)) return;
    setGroupMembers(prev => [...prev, entry]);
  };

  const addFromDashboard = entry => {
    let next = [...groupMembers, entry].filter(
      (v, i, a) => a.findIndex(t => t.id === v.id) === i
    );

    const remaining = 6 - next.length;
    if (remaining > 0) {
      const fill = autoSuggested.filter(
        e => !next.find(g => g.id === e.id)
      );
      next = next.concat(fill.slice(0, remaining));
    }

    setGroupMembers(next.slice(0, 6));
  };

  const removeFromGroup = id => {
    setGroupMembers(prev => prev.filter(e => e.id !== id));
  };

  /* ---------- RENDER ---------- */

  return (
    <div className="admin-container">
      <nav className="admin-nav">Second Draft</nav>

      {!groupingActive && (
        <div className="admin-filters">
          <select onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">All statuses</option>
            <option value="ACCEPT">Accept</option>
            <option value="REJECT">Reject</option>
            <option value="HOLD">Hold</option>
            <option value="CONSTRAINT_AGE">Age constraint</option>
            <option value="CONSTRAINT_RELATIONSHIP">Relationship constraint</option>
          </select>

          <select onChange={e => setFilters(f => ({ ...f, relationship: e.target.value }))}>
            <option value="">All relationships</option>
            <option value="single">Single</option>
            <option value="with_someone">With someone</option>
          </select>

          <select onChange={e => setFilters(f => ({ ...f, diet: e.target.value }))}>
            <option value="">All diets</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="eggetarian">Eggetarian</option>
            <option value="non_vegetarian">Non-vegetarian</option>
          </select>

          <input
            type="number"
            placeholder="Min age"
            onChange={e => setFilters(f => ({ ...f, minAge: e.target.value }))}
          />
          <input
            type="number"
            placeholder="Max age"
            onChange={e => setFilters(f => ({ ...f, maxAge: e.target.value }))}
          />

          <select onChange={e => setFilters(f => ({ ...f, sortBy: e.target.value }))}>
            <option value="">Default order</option>
            <option value="name">Name (A–Z)</option>
            <option value="score_desc">Score (high → low)</option>
            <option value="score_asc">Score (low → high)</option>
          </select>
        </div>
      )}

      {/* ---------- MAIN TABLE ---------- */}
      <table className="admin-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Age</th>
            <th>Relationship</th>
            <th>AI Score</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {(groupingActive ? acceptedSorted : visibleApplicants).map(
            (entry, i) => (
              <tr
                key={entry.id}
                className="clickable-row"
                onClick={() => {
                  if (!groupingActive) setSelected(entry);
                }}
              >
                <td>{i + 1}</td>
                <td>{entry.applicant.name}</td>
                <td>{entry.applicant.age}</td>
                <td>{entry.applicant.relationship}</td>
                <td>{getScore(entry) ?? "—"}</td>
                <td>{entry.applicant.email}</td>
                <td>{entry.applicant.phone}</td>
                <td>
                  {resolveFinalStatus(entry)}
                  {groupingActive && (
                    <button
                      className="add-btn"
                      disabled={
                        groupMembers.length >= 6 ||
                        groupMembers.find(e => e.id === entry.id)
                      }
                      onClick={e => {
                        e.stopPropagation();
                        addFromDashboard(entry);
                      }}
                    >
                      +
                    </button>
                  )}
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>

      {!groupingActive && (
        <button
          className="grouping-trigger"
          onClick={() => {
            setGroupingActive(true);
            setGroupMembers([]);
            setSelected(null);
          }}
        >
          Start grouping
        </button>
      )}

      {/* ---------- GROUPING PANEL ---------- */}
      {groupingActive && (
        <div className="grouping-panel">
          <h3>Suggested group</h3>

          <table className="grouping-table suggestion">
            <tbody>
              {autoSuggested.map(entry => {
                const added = groupMembers.find(e => e.id === entry.id);
                return (
                  <tr key={entry.id} style={{ opacity: added ? 1 : 0.6 }}>
                    <td>{entry.applicant.name}</td>
                    <td>{getScore(entry)}</td>
                    <td>{entry.applicant.dietaryPreference}</td>
                    <td>
                      <button
                        disabled={added || groupMembers.length >= 6}
                        onClick={() => addToGroup(entry)}
                      >
                        +
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h3>Current group ({groupMembers.length}/6)</h3>

          <table className="grouping-table">
            <tbody>
              {groupMembers.map(entry => (
                <tr key={entry.id}>
                  <td>{entry.applicant.name}</td>
                  <td>{getScore(entry)}</td>
                  <td>{entry.applicant.dietaryPreference}</td>
                  <td>
                    <button onClick={() => removeFromGroup(entry.id)}>−</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {groupMembers.length >= 4 && (
            <button
              className="finalize-btn"
              onClick={() => setGroupingActive(false)}
            >
              Finalize group
            </button>
          )}
        </div>
      )}

      {/* ---------- DETAIL PANEL ---------- */}
      {selected && !groupingActive && (
        <ApplicantDetail
          entry={selected}
          onClose={() => setSelected(null)}
          onUpdate={updated =>
            setApplicants(prev =>
              prev.map(e => (e.id === updated.id ? updated : e))
            )
          }
        />
      )}
    </div>
  );
}
