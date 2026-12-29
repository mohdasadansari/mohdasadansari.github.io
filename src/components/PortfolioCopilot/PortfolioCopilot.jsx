import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { projectsData } from "../../data/projectsData";
import "./PortfolioCopilot.css";

const QUICK_CHIPS = [
  "Genetix Architecture",
  "WhatBytes Impact",
  "Core Tech Stack",
  "DSA & LeetCode",
  "Reach Out",
];

const generateReply = (rawQuery) => {
  const q = rawQuery.toLowerCase().trim();

  if (
    q.includes("hello") ||
    q.includes("hi") ||
    q.includes("hey") ||
    q.includes("namaste")
  ) {
    return {
      text: "Hey! I'm Asad's Copilot. Ask me anything about Mohd Asad Ansari's projects (Genetix, PathCraft, EduAccess), WhatBytes experience, DSA stats, or tech stack.",
      links: [{ label: "Explore Projects", to: "/projects" }],
    };
  }

  if (q.includes("genetix") || q.includes("website builder") || q.includes("ai")) {
    const p = projectsData.find((item) => item.slug === "genetix");
    return {
      text: `Genetix is Asad's flagship multi-model AI website builder (${p?.techStack.slice(0, 5).join(", ")}). It routes across Gemini, Groq, and OpenAI with automatic fallback, live Desktop/Tablet/Mobile sandboxed previews, Socket.io collaboration, and 1-click clean ZIP export.`,
      links: [
        { label: "View Genetix Details", to: "/projects/genetix" },
        { label: "Open genetix.studio", href: "https://genetix.studio/" },
      ],
    };
  }

  if (q.includes("pathcraft") || q.includes("pathfinder") || q.includes("algo")) {
    return {
      text: "PathCraft is an interactive pathfinding visualizer built in pure vanilla JavaScript with zero external dependencies. It visualizes Dijkstra, A*, BFS, and DFS at 60 FPS with custom wall drawing and recursive maze generation.",
      links: [
        { label: "View PathCraft Details", to: "/projects/pathcraft" },
        { label: "Open Live App", href: "https://pathcraft-anx.netlify.app/" },
      ],
    };
  }

  if (q.includes("eduaccess") || q.includes("recall") || q.includes("study")) {
    return {
      text: "EduAccess is an AI-assisted study & semantic recall platform built with MERN + Firebase + Gemini AI, featuring 9 protected study modules and similarity scoring.",
      links: [{ label: "View EduAccess", to: "/projects/eduaccess" }],
    };
  }

  if (
    q.includes("whatbytes") ||
    q.includes("experience") ||
    q.includes("intern") ||
    q.includes("work") ||
    q.includes("impact")
  ) {
    return {
      text: "At WhatBytes (Sep 2025 – Dec 2026), Asad worked as a Full-Stack Developer handling TypeScript, Django, Next.js, React, Node.js, and MongoDB. Key impact: resolved DB bottlenecks for 300+ DAU, cut Razorpay payment failures by 35%, built OTP auth for 500+ users, and slashed Socket.io support latency by 60%.",
      links: [{ label: "Full Experience", to: "/experience" }],
    };
  }

  if (
    q.includes("stack") ||
    q.includes("skill") ||
    q.includes("tech") ||
    q.includes("language")
  ) {
    return {
      text: "Core stack: Next.js, React.js, TypeScript, Node.js, Express.js, Django, Python, Java, MongoDB, SQLite, Tailwind CSS, Socket.io, JWT, Razorpay, and Gemini/OpenAI LLM integrations.",
      links: [{ label: "Explore Projects", to: "/projects" }],
    };
  }

  if (
    q.includes("dsa") ||
    q.includes("leetcode") ||
    q.includes("gfg") ||
    q.includes("codeforces") ||
    q.includes("coding")
  ) {
    return {
      text: "Asad has solved 1000+ DSA problems across LeetCode (Ninja_ansari), GeeksforGeeks, HackerRank, and Codeforces, and is a 3x Hackathon Winner + 2nd in Coder of the Month.",
      links: [{ label: "Coding Platforms", to: "/platforms" }],
    };
  }

  if (
    q.includes("education") ||
    q.includes("college") ||
    q.includes("gla") ||
    q.includes("degree") ||
    q.includes("graduat")
  ) {
    return {
      text: "Mohd Asad Ansari graduated in 2026 with a B.Tech in Computer Science & Engineering (First Division with Honours) from GLA University, Mathura.",
      links: [{ label: "Education Details", to: "/education" }],
    };
  }

  if (
    q.includes("contact") ||
    q.includes("reach") ||
    q.includes("hire") ||
    q.includes("email") ||
    q.includes("linkedin")
  ) {
    return {
      text: "You can message Asad directly via the Contact form on this site or connect on LinkedIn (/in/asad-as2).",
      links: [
        { label: "Open Contact Form", to: "/contact" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/asad-as2/" },
      ],
    };
  }

  // Match any project name from projectsData
  const matchedProject = projectsData.find(
    (p) =>
      q.includes(p.topic.toLowerCase()) ||
      q.includes(p.slug.toLowerCase()) ||
      p.techStack.some((t) => q.includes(t.toLowerCase()))
  );

  if (matchedProject) {
    return {
      text: `${matchedProject.topic} (${matchedProject.category}): ${matchedProject.achievement}`,
      links: [
        { label: `Open ${matchedProject.topic}`, to: `/projects/${matchedProject.slug}` },
      ],
    };
  }

  return {
    text: "I can help with Asad's projects (Genetix, PathCraft, EduAccess, BlogBuddy, IPL Crux), WhatBytes engineering impact, tech stack, DSA stats, or contact info. Try one of the quick prompts below!",
    links: [{ label: "Browse All Projects", to: "/projects" }],
  };
};

const PortfolioCopilot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm Asad's Copilot. Ask me about Genetix, WhatBytes experience, DSA stats, or tech stack.",
      links: [],
    },
  ]);

  const navigate = useNavigate();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  const sendPrompt = (queryText) => {
    const trimmed = queryText.trim();
    if (!trimmed || isTyping) return;

    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateReply(trimmed);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: reply.text, links: reply.links || [] },
      ]);
      setIsTyping(false);
    }, 360);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <div className="copilot-root">
      {isOpen && (
        <div
          className="copilot-panel glass-card"
          role="dialog"
          aria-label="Asad's Copilot"
        >
          <div className="copilot-header">
            <div className="copilot-title-wrap">
              <span className="copilot-status-dot" aria-hidden="true" />
              <div>
                <h4>Asad&apos;s Copilot</h4>
                <span>Portfolio Guide</span>
              </div>
            </div>
            <button
              type="button"
              className="copilot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close Copilot"
            >
              &times;
            </button>
          </div>

          <div className="copilot-messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`copilot-msg ${msg.sender === "user" ? "user" : "bot"}`}
              >
                <p>{msg.text}</p>
                {msg.links && msg.links.length > 0 && (
                  <div className="copilot-msg-links">
                    {msg.links.map((lnk, i) =>
                      lnk.to ? (
                        <button
                          key={i}
                          type="button"
                          className="copilot-link-btn"
                          onClick={() => {
                            navigate(lnk.to);
                            setIsOpen(false);
                          }}
                        >
                          {lnk.label} &rarr;
                        </button>
                      ) : (
                        <a
                          key={i}
                          href={lnk.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="copilot-link-btn"
                        >
                          {lnk.label} &#8599;
                        </a>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="copilot-msg bot copilot-typing">
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="copilot-chips">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className="copilot-chip"
                onClick={() => sendPrompt(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <form className="copilot-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask about projects, skills..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask Asad's Copilot"
            />
            <button type="submit" aria-label="Send message">
              &#10148;
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="copilot-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle Asad's Copilot"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" />
          <path d="M5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9L5 17z" />
        </svg>
        <span className="copilot-fab-label">Copilot</span>
      </button>
    </div>
  );
};

export default PortfolioCopilot;
