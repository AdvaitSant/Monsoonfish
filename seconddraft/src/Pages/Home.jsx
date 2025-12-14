import { useState } from "react";
import Navbar from "../components/Navbar/Navbar";
import Hero from "../components/Hero/Hero";
import FormOverlay from "../components/Overlay/FormOverlay";
import Section from "../components/Section/Section";
import Footer from "../components/Footer/Footer";

export default function Home() {
  const [showForm, setShowForm] = useState(false);

  return (
    <>
  <Navbar onReserve={() => setShowForm(true)} />

  {/* NAVBAR SPACER */}
  <div style={{ height: "var(--navbar-height)" }} />

  <Hero onBegin={() => setShowForm(true)} />
  <Section />

  {showForm && <FormOverlay onClose={() => setShowForm(false)} />}

<Footer/>
</>
  );
}
