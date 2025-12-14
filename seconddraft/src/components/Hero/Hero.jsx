import heroLeft from "./hero-left.png";
import heroRight from "./hero-right.png";
import "./Hero.css";
import useReveal from "../../hooks/useReveal";

export default function Hero({ onBegin }) {
  const [panelRef, panelVisible] = useReveal({ threshold: 0.25 });

  return (
    <section className="hero">
      <div
        className="hero-half hero-left"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${heroLeft})`,
        }}
      >
        <div className="hero-text">
          <h1>
            A place for people who <em>revise</em>.
          </h1>
          <p>
            Familiar food, reinterpreted.  
            Seven courses shaped by memory and perspective.
          </p>
        </div>
      </div>

      <div
        className="hero-half hero-right"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.35)), url(${heroRight})`,
        }}
      >
        <div
          ref={panelRef}
          className={`panel reveal ${panelVisible ? "visible" : ""}`}
        >
          <span>Tonight’s Prompt</span>
          <h2>Finish a thought you never said out loud.</h2>
          <button onClick={onBegin}>Begin</button>
        </div>
      </div>
    </section>
  );
}
