import { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import About from "./Pages/AboutMe/About";
import Projects from "./Pages/Projects/Projects";
import Platforms from "./Pages/Platforms/Platforms";
import Contact from "./Pages/Contact/Contact";
import SkillsAndExp from "./Pages/SkillsAndExp/SkillsAndExp";
import Achievement from './Pages/Achievements/Achievement';
import Experience from './Pages/Experience/Experience';
import Education from './Pages/Education/Education';
import ProjectDetails from './Pages/ProjectDetails/ProjectDetails';
import ScrollToTop from "./ScrollToTop";
import ScrollToTopButton from "./ScrollToTopButton";
import SayHiButton from "./components/SayHiButton/SayHiButton";
import ScrollProgress from "./components/ScrollProgress/ScrollProgress";
import CursorTrail from "./components/CursorTrail/CursorTrail";
import ThemeStudio from "./components/ThemeStudio/ThemeStudio";
import PortfolioCopilot from "./components/PortfolioCopilot/PortfolioCopilot";
import CommandPalette from "./components/CommandPalette/CommandPalette";
import DevTerminal from "./components/DevTerminal/DevTerminal";
import { initSessionTracking, trackVisitor } from "./utils/visitorTracker";

import "./App.css";

function AppContent() {
  const location = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  useEffect(() => {
    const cleanup = initSessionTracking();
    return cleanup;
  }, []);

  useEffect(() => {
    trackVisitor(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <ScrollProgress />
      <CursorTrail />
      <ThemeStudio isOpen={studioOpen} onClose={() => setStudioOpen(false)} />
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onOpenTerminal={() => setTerminalOpen(true)}
        onOpenStudio={() => setStudioOpen(true)}
      />
      <DevTerminal
        isOpen={terminalOpen}
        onClose={() => setTerminalOpen(false)}
      />

      <ScrollToTop />
      <div style={{ position: "relative", zIndex: 1 }}>
        <Header
          onOpenCommand={() => setCommandOpen(true)}
          onOpenTerminal={() => setTerminalOpen(true)}
          onOpenStudio={() => setStudioOpen((prev) => !prev)}
        />
        <Routes>
          <Route
            path="/"
            element={
              <>
                <About />
                <Experience />
                <Education />
                <Projects />
                <Achievement />
                <SkillsAndExp />
                <Platforms />
                <Contact />
              </>
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetails />} />
          <Route path="/platforms" element={<Platforms />} />
          <Route path="/achievements" element={<Achievement />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/education" element={<Education />} />
        </Routes>
        <Footer />
        <ScrollToTopButton />
        <PortfolioCopilot />
        <SayHiButton />
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
