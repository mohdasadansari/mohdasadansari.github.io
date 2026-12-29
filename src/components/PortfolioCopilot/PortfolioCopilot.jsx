import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { projectsData } from "../../data/projectsData";
import "./PortfolioCopilot.css";

const QUICK_CHIPS = [
  "💼 Hire Me",
  "About Asad",
  "Genetix",
  "PathCraft",
  "Projects",
  "Experience",
  "DSA & LeetCode",
  "Contact",
];

const INITIAL_MESSAGE = {
  sender: "bot",
  text: "Hello! 👋 I'm Asad's AI Assistant. Ask me about his skills, any project (Genetix, PathCraft, EduAccess, BlogBuddy, IplCrux...), WhatBytes experience, DSA stats, or how to hire/contact him.",
  links: [],
};

const PROJECT_ALIASES = {
  genetix: ["genetix", "website builder", "ai builder"],
  pathcraft: ["pathcraft", "pathfinder", "path finder", "dijkstra", "a*"],
  eduaccess: ["eduaccess", "edu access", "recall", "revision"],
  blogbuddy: ["blogbuddy", "blog buddy", "megablog", "mega blog"],
  iplcrux: ["iplcrux", "ipl crux", "ipl", "cricket"],
  stayease: ["stayease", "stay ease", "wanderlust", "hotel"],
  addressbook: ["addressbook", "address book"],
  portfolio: ["portfolio"],
  "shopping-cart": ["shopping cart", "shopping-cart", "ecommerce", "cart"],
  "weather-app": ["weather app", "weather-app", "weather"],
  "bubble-changer": ["bubble changer", "bubble-changer", "bubble"],
};

const findProjectInQuery = (q) => {
  for (const project of projectsData) {
    const aliases = PROJECT_ALIASES[project.slug] || [];
    if (
      q.includes(project.topic.toLowerCase()) ||
      q.includes(project.slug.toLowerCase()) ||
      aliases.some((alias) => q.includes(alias))
    ) {
      return project;
    }
  }
  return null;
};

const formatProjectReply = (p) => {
  const links = [{ label: "View Full Details", to: `/projects/${p.slug}` }];
  if (p.link && p.link.startsWith("http")) {
    links.push({ label: "Live Project", href: p.link });
  }
  if (p.github) {
    links.push({ label: "GitHub", href: p.github });
  }

  return {
    text: `${p.topic} (${p.category}) — ${p.summary}`,
    sections: [
      { title: "Problem Solved", body: p.problemSolved },
      { title: "Tech Stack", body: p.techStack.join(" · ") },
      { title: "Key Features", list: p.keyFeatures },
      { title: "Impact", list: p.impactStats },
    ],
    links,
  };
};

const RobotIcon = ({ idPrefix = "asad3d" }) => (
  <svg className="ai-robot-svg" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id={`${idPrefix}-metal`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".55" stopColor="#e3e6ee" />
        <stop offset="1" stopColor="#8f97a8" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-visor`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2d3240" />
        <stop offset="1" stopColor="#07090d" />
      </linearGradient>
      <radialGradient id={`${idPrefix}-glow`} cx=".45" cy=".4" r=".65">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".35" stopColor="#8af7ff" />
        <stop offset="1" stopColor="#00a8ff" />
      </radialGradient>
    </defs>
    <ellipse cx="32" cy="57" rx="15" ry="2.6" fill="#000" opacity=".22" />
    <rect x="30.4" y="8" width="3.2" height="9" rx="1.6" fill={`url(#${idPrefix}-metal)`} />
    <circle cx="32" cy="7.5" r="4" fill={`url(#${idPrefix}-glow)`} />
    <rect x="6" y="27" width="7" height="14" rx="3.5" fill={`url(#${idPrefix}-metal)`} />
    <rect x="51" y="27" width="7" height="14" rx="3.5" fill={`url(#${idPrefix}-metal)`} />
    <rect x="11" y="16" width="42" height="37" rx="13" fill={`url(#${idPrefix}-metal)`} />
    <rect x="16" y="18.5" width="32" height="5" rx="2.5" fill="#fff" opacity=".75" />
    <rect x="15.5" y="26" width="33" height="20" rx="10" fill={`url(#${idPrefix}-visor)`} />
    <path d="M19.5 29.5q12.5-3.8 25 0" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="25" cy="35.5" rx="4" ry="4.6" fill={`url(#${idPrefix}-glow)`} />
    <ellipse cx="39" cy="35.5" rx="4" ry="4.6" fill={`url(#${idPrefix}-glow)`} />
    <path d="M27.5 41.5q4.5 2.6 9 0" fill="none" stroke="#8af7ff" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const generateReply = (rawQuery) => {
  const q = rawQuery.toLowerCase().trim();

  if (
    q === "hi" ||
    q === "hello" ||
    q === "hey" ||
    q.includes("namaste") ||
    q.includes("salam")
  ) {
    return {
      text: "Hello! 👋 I'm Asad's AI Assistant. Ask me about any project (Genetix, PathCraft, EduAccess, BlogBuddy, IplCrux), his WhatBytes experience, DSA stats, or how to hire him.",
      links: [{ label: "Explore Projects", to: "/projects" }],
    };
  }

  // 1. Check specific project match first so manual queries return full details
  const matchedProject = findProjectInQuery(q);
  if (matchedProject) {
    return formatProjectReply(matchedProject);
  }

  // 2. Hire Me / Contact
  if (
    q.includes("hire") ||
    q.includes("contact") ||
    q.includes("reach") ||
    q.includes("email") ||
    q.includes("linkedin") ||
    q.includes("resume")
  ) {
    return {
      text: "Interested in hiring or collaborating with Mohd Asad Ansari? He is a 2026 Computer Science Engineer (GLA University) with 1+ year of full-stack experience in Next.js, React, TypeScript, Node.js, and Django, plus 1011+ LeetCode problems solved.",
      sections: [
        {
          title: "Quick Actions",
          body: "Send a direct message via the Contact form, connect on LinkedIn, or view his Resume & GitHub below.",
        },
      ],
      links: [
        { label: "Open Contact Form", to: "/contact" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/asad-as2/" },
        { label: "GitHub", href: "https://github.com/asad-as1" },
        {
          label: "Resume",
          href: "https://drive.google.com/file/d/1WCq0TV85ZPWoQ82i5ngrCRksKDpeVvZA/view?usp=sharing",
        },
      ],
    };
  }

  // 3. General Projects overview
  if (q.includes("project")) {
    return {
      text: "Here are Asad's top featured projects (ask me about any project name for full architecture, features & links):",
      sections: [
        {
          title: "Featured Builds",
          list: [
            "Genetix — Multi-model AI website builder (genetix.studio)",
            "PathCraft — Interactive Dijkstra/A*/BFS/DFS visualizer (pathcraft-anx.netlify.app)",
            "EduAccess — AI semantic recall & revision platform",
            "BlogBuddy — Full-stack blogging platform",
            "IplCrux — Cricket analytics & match insights",
          ],
        },
      ],
      links: [
        { label: "Browse All Projects", to: "/projects" },
        { label: "Genetix Details", to: "/projects/genetix" },
        { label: "PathCraft Details", to: "/projects/pathcraft" },
      ],
    };
  }

  if (q.includes("about asad") || q.includes("who is asad")) {
    return {
      text: "Mohd Asad Ansari is a 2026 Computer Science Engineer (GLA University) and Full-Stack Software Developer with 1+ year of experience across Next.js, React, TypeScript, Node.js, and Django.",
      links: [
        { label: "View Experience", to: "/experience" },
        { label: "Explore Projects", to: "/projects" },
      ],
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
      text: "Full-Stack Developer @ WhatBytes (Sep 2025 – Dec 2026):",
      sections: [
        {
          title: "Key Engineering Impact",
          list: [
            "Resolved critical DB querying, filtering & sorting bottlenecks for 300+ daily active users",
            "Integrated Razorpay webhooks & signature verification, cutting payment failures by 35%",
            "Built end-to-end JWT + SMS OTP authentication for 500+ registrations",
            "Engineered real-time Socket.io support between POS & admin dashboard (-60% latency)",
          ],
        },
        {
          title: "Stack Used",
          body: "TypeScript · Django · SQLite · Next.js · React · Node.js · MongoDB · Express · Socket.io · Razorpay",
        },
      ],
      links: [{ label: "Full Experience Page", to: "/experience" }],
    };
  }

  if (
    q.includes("stack") ||
    q.includes("skill") ||
    q.includes("tech") ||
    q.includes("language")
  ) {
    return {
      text: "Asad's Core Engineering Stack:",
      sections: [
        {
          title: "Frontend",
          body: "Next.js, React.js, TypeScript, JavaScript, Tailwind CSS, Framer Motion",
        },
        {
          title: "Backend & Databases",
          body: "Node.js, Express.js, Django, Python, Java, MongoDB, SQLite, Socket.io, REST APIs, JWT",
        },
        {
          title: "AI & Integrations",
          body: "Gemini AI, Groq, OpenAI, Razorpay Webhooks, Firebase, Git/GitHub",
        },
      ],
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
      text: "DSA & Competitive Programming Stats:",
      sections: [
        {
          title: "Profiles & Milestones",
          list: [
            "1011+ LeetCode problems solved (409 Easy / 528 Medium / 74 Hard) — Ninja_ansari",
            "563+ GitHub commits across 40+ public repositories (asad-as1)",
            "Coder of the Month (2nd Position) & Coder of the Session (3rd Position)",
            "Summer Synergy Showcase (S3) Hackathon — 2nd Position among 200+ teams",
          ],
        },
      ],
      links: [
        { label: "Coding Platforms", to: "/platforms" },
        { label: "LeetCode", href: "https://leetcode.com/u/Ninja_ansari/" },
      ],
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
      text: "Education Background:",
      sections: [
        {
          title: "B.Tech in Computer Science (2022 – 2026)",
          body: "GLA University, Mathura — First Division with Honours. Focus: DSA, OOPS, OS, DBMS, Computer Networks, Cloud Computing & Full-Stack Engineering.",
        },
      ],
      links: [{ label: "Education Details", to: "/education" }],
    };
  }

  return {
    text: "I can give you full details on any project (type Genetix, PathCraft, EduAccess, BlogBuddy, IplCrux, StayEase, etc.), WhatBytes experience, tech stack, DSA stats, or hiring/contact links!",
    links: [
      { label: "Browse All Projects", to: "/projects" },
      { label: "Contact / Hire Me", to: "/contact" },
    ],
  };
};

const PortfolioCopilot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);

  const navigate = useNavigate();
  const bottomRef = useRef(null);
  const recognizerRef = useRef(null);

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
        {
          sender: "bot",
          text: reply.text,
          sections: reply.sections || [],
          links: reply.links || [],
        },
      ]);
      setIsTyping(false);
    }, 320);
  };

  const handleClearChat = () => {
    if (isTyping) return;
    setMessages([INITIAL_MESSAGE]);
  };

  const toggleVoice = () => {
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (listening && recognizerRef.current) {
      recognizerRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript.trim()) {
        sendPrompt(transcript);
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognizerRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const hasSpeech =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <div className="copilot-root">
      {isOpen && (
        <div
          className="copilot-panel glass-card"
          role="dialog"
          aria-label="Asad's AI Assistant"
        >
          <div className="copilot-header">
            <div className="copilot-title-wrap">
              <div className="copilot-avatar">
                <RobotIcon idPrefix="asad-head" />
              </div>
              <div>
                <h4>Asad&apos;s AI Assistant</h4>
                <span>Ask anything about my profile</span>
              </div>
            </div>
            <div className="copilot-head-actions">
              <button
                type="button"
                className="copilot-hbtn"
                onClick={handleClearChat}
                title="Clear chat"
                aria-label="Clear chat"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                </svg>
              </button>
              <button
                type="button"
                className="copilot-hbtn copilot-close"
                onClick={() => setIsOpen(false)}
                title="Close"
                aria-label="Close AI Assistant"
              >
                &times;
              </button>
            </div>
          </div>

          <div className="copilot-messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`copilot-msg ${msg.sender === "user" ? "user" : "bot"}`}
              >
                <p>{msg.text}</p>

                {msg.sections &&
                  msg.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="copilot-msg-section">
                      <span className="copilot-sec-title">{sec.title}</span>
                      {sec.body && <p className="copilot-sec-body">{sec.body}</p>}
                      {sec.list && (
                        <ul className="copilot-sec-list">
                          {sec.list.map((item, lIdx) => (
                            <li key={lIdx}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}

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
              placeholder={listening ? "Listening..." : "Ask about any project, skill..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask Asad's AI Assistant"
            />
            {hasSpeech && (
              <button
                type="button"
                className={`copilot-mic-btn ${listening ? "listening" : ""}`}
                onClick={toggleVoice}
                title="Voice input"
                aria-label="Voice input"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.9V21h2v-2.1a7 7 0 006-6.9h-2z" />
                </svg>
              </button>
            )}
            <button type="submit" className="copilot-send-btn" aria-label="Send message">
              &#10148;
            </button>
          </form>
        </div>
      )}

      <div className="copilot-launcher-row">
        {!isOpen && (
          <button
            type="button"
            className="copilot-hint"
            onClick={() => setIsOpen(true)}
          >
            Ask my AI assistant 👋
          </button>
        )}

        <button
          type="button"
          className="copilot-fab"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Open chat with Asad's AI assistant"
          aria-expanded={isOpen}
          title="Ask my AI assistant"
        >
          <RobotIcon idPrefix="asad-fab" />
        </button>
      </div>
    </div>
  );
};

export default PortfolioCopilot;
