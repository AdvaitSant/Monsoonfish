import "./Section.css";
import useReveal from "../../hooks/useReveal";

export default function Section() {
  const [ref, visible] = useReveal();

  return (
    <section
      ref={ref}
      className={`section reveal ${visible ? "visible" : ""}`}
    >
      <div className="section-container">
        <h2 className="section-title">A Second Draft of the Familiar</h2>

        <p className="section-description">
          At Second Draft, we revisit dishes that have lived with us for years —
          street-side staples, home kitchen classics, and regional favorites —
          and rework them with clarity, restraint, and respect.
        </p>

        <p className="section-description">
          Each plate is an iteration, not a replacement. The memory remains;
          the execution evolves.
        </p>
      </div>
    </section>
  );
}
