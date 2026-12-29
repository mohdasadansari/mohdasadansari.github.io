import React, { useEffect, useRef, useState } from "react";
import "./DevTerminal.css";

const COMMAND_OUTPUT = {
  help: [
    "Available commands:",
    "  whoami      - Developer intro & education",
    "  experience  - Production work & impact",
    "  skills      - Core tech stack",
    "  projects    - Featured applications",
    "  dsa         - Problem solving & achievements",
    "  contact     - Reach out / social links",
    "  clear       - Clear terminal output",
  ],
  whoami: [
    "Mohd Asad Ansari — Software Developer & Computer Science Engineer",
    "B.Tech CSE (2026 Graduate), GLA University, Mathura",
    "Focus: Full-Stack Architecture, AI Integrations, System Stability",
  ],
  experience: [
    "Full-Stack Developer @ WhatBytes (Sep 2025 – Dec 2026)",
    "  • Fixed DB bottlenecks across 300+ daily active users",
    "  • Razorpay webhook integration (-35% payment failures)",
    "  • JWT + OTP Auth flow for 500+ registrations",
    "  • Socket.io real-time support (-60% latency)",
  ],
  skills: [
    "Frontend : React.js, Next.js, TypeScript, Tailwind CSS, Framer Motion",
    "Backend  : Node.js, Express.js, Django, Python, REST APIs, Socket.io",
    "Database : MongoDB, SQLite, SQL",
    "Tools    : Git, GitHub, Postman, Razorpay, Gemini/OpenAI APIs",
  ],
  projects: [
    "1. Genetix      -> https://genetix.studio/ (Multi-LLM AI Website Builder)",
    "2. PathCraft    -> https://pathcraft-anx.netlify.app/ (Algorithm Visualizer)",
    "3. EduAccess    -> Semantic Recall & Revision AI Platform",
    "4. BlogBuddy    -> Full-Stack Publishing Platform",
    "5. IPL Crux     -> Cricket Analytics & Match Insights",
  ],
  dsa: [
    "• 1000+ DSA Problems Solved (LeetCode: Ninja_ansari, GFG, Codeforces)",
    "• 3x Hackathon Winner",
    "• 2nd Position — Coder of the Month",
  ],
  contact: [
    "Portfolio : https://asadansari.me/",
    "LinkedIn  : https://www.linkedin.com/in/asad-as2/",
    "GitHub    : https://github.com/asad-as1",
    "LeetCode  : https://leetcode.com/u/Ninja_ansari/",
  ],
};

const DevTerminal = ({ isOpen, onClose }) => {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([
    {
      type: "system",
      lines: [
        "Welcome to Asad's Dev Terminal v1.0",
        'Type "help" to see available commands.',
      ],
    },
  ]);
  const inputRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history, isOpen]);

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setHistory([]);
      return;
    }

    if (cmd === "exit") {
      onClose();
      return;
    }

    const out = COMMAND_OUTPUT[cmd] || [
      `Command not found: "${cmd}". Type "help" for valid commands.`,
    ];

    setHistory((prev) => [
      ...prev,
      { type: "cmd", text: cmd },
      { type: "out", lines: out },
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(input);
    setInput("");
  };

  if (!isOpen) return null;

  return (
    <div className="term-backdrop" onClick={onClose}>
      <div
        className="term-window"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Developer Terminal"
      >
        <div className="term-titlebar">
          <div className="term-dots">
            <span className="dot-red" onClick={onClose} />
            <span className="dot-yellow" />
            <span className="dot-green" />
          </div>
          <span className="term-title">asad@portfolio: ~</span>
          <button
            type="button"
            className="term-close"
            onClick={onClose}
            aria-label="Close terminal"
          >
            &times;
          </button>
        </div>

        <div
          className="term-body"
          ref={bodyRef}
          onClick={() => inputRef.current?.focus()}
        >
          {history.map((entry, idx) =>
            entry.type === "cmd" ? (
              <div key={idx} className="term-line">
                <span className="term-prompt">asad@dev:~$</span> {entry.text}
              </div>
            ) : (
              <div key={idx} className="term-block">
                {entry.lines.map((line, i) => (
                  <div key={i} className="term-out-line">
                    {line}
                  </div>
                ))}
              </div>
            )
          )}

          <form className="term-input-line" onSubmit={handleSubmit}>
            <span className="term-prompt">asad@dev:~$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="type 'help'..."
              aria-label="Terminal command input"
              autoComplete="off"
              spellCheck="false"
            />
          </form>
        </div>
      </div>
    </div>
  );
};

export default DevTerminal;
