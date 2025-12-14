import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Global styles (typography, variables, resets)
import "./index.css";
import "./styles/variables.css";
import "./styles/animations.css";


const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
