import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { projectsData } from "../../data/projectsData";
import "./CommandPalette.css";

const CommandPalette = ({ isOpen, onClose, onOpenTerminal, onOpenStudio }) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const items = useMemo(() => {
    const base = [
      { type: "Page", label: "Home", action: () => navigate("/") },
      { type: "Page", label: "All Projects", action: () => navigate("/projects") },
      { type: "Page", label: "Work Experience", action: () => navigate("/experience") },
      { type: "Page", label: "Education", action: () => navigate("/education") },
      { type: "Page", label: "Achievements", action: () => navigate("/achievements") },
      { type: "Page", label: "Coding Platforms", action: () => navigate("/platforms") },
      { type: "Page", label: "Contact / Get In Touch", action: () => navigate("/contact") },
      { type: "Tool", label: "Open Visual Studio (Themes & Backdrops)", action: onOpenStudio },
      { type: "Tool", label: "Open Dev Terminal (>_)", action: onOpenTerminal },
      {
        type: "Link",
        label: "GitHub (asad-as1)",
        action: () => window.open("https://github.com/asad-as1", "_blank", "noopener,noreferrer"),
      },
      {
        type: "Link",
        label: "LinkedIn (asad-as2)",
        action: () => window.open("https://www.linkedin.com/in/asad-as2/", "_blank", "noopener,noreferrer"),
      },
      {
        type: "Link",
        label: "LeetCode (Ninja_ansari)",
        action: () => window.open("https://leetcode.com/u/Ninja_ansari/", "_blank", "noopener,noreferrer"),
      },
    ];

    const projectItems = projectsData.map((p) => ({
      type: "Project",
      label: `${p.topic} — ${p.category}`,
      action: () => navigate(`/projects/${p.slug}`),
    }));

    return [...base, ...projectItems];
  }, [navigate, onOpenStudio, onOpenTerminal]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!isOpen) return null;

  return (
    <div className="cmd-backdrop" onClick={onClose}>
      <div
        className="cmd-modal glass-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick Navigator"
      >
        <div className="cmd-search-row">
          <span className="cmd-icon" aria-hidden="true">&#8981;</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Jump to a project, page, or tool..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="cmd-esc" onClick={onClose}>
            ESC
          </button>
        </div>

        <div className="cmd-list">
          {filtered.length === 0 ? (
            <div className="cmd-empty">No matching items found.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={idx}
                type="button"
                className="cmd-item"
                onClick={() => {
                  item.action();
                  onClose();
                }}
              >
                <span className="cmd-badge">{item.type}</span>
                <span className="cmd-label">{item.label}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
