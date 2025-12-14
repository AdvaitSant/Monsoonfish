import { useEffect } from "react";
import ReservationForm from "../Form/ReservationForm";
import "./FormOverlay.css";

export default function FormOverlay({ onClose }) {
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="overlay-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="overlay-close" onClick={onClose}>
          ✕
        </button>

        <ReservationForm onClose={onClose} />
      </div>
    </div>
  );
}
