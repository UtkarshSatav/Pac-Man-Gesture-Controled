"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Tracks from "@/components/Tracks";
import Schedule from "@/components/Schedule";
import Speakers from "@/components/Speakers";
import Prizes from "@/components/Prizes";
import Sponsors from "@/components/Sponsors";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import PacmanFloatingIcon from "@/components/PacmanFloatingIcon";
import PacmanModal from "@/components/PacmanModal";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <Navbar />
      <Hero />
      <About />
      <Tracks />
      <Schedule />
      <Speakers />
      <Prizes />
      <Sponsors />
      <FAQ />
      <Footer />

      <PacmanFloatingIcon onClick={() => setIsModalOpen(true)} />
      <PacmanModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </main>
  );
}

