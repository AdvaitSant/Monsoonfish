import "./Navbar.css";

export default function Navbar({ onReserve }) {
  return (
    <nav className="navbar">
      <div className="navbar-logo">Second Draft</div>
      <button className="navbar-cta" onClick={onReserve}>
        Request a Table
      </button>
    </nav>
  );
}
