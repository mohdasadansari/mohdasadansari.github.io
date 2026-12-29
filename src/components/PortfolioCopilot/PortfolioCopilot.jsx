import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { projectsData } from "../../data/projectsData";
import "./PortfolioCopilot.css";

const QUICK_CHIPS = [
  "💼 Hire Me",
  "About Asad",
  "Genetix Architecture",
  "WhatBytes Experience",
  "Core Tech Stack",
  "DSA & LeetCode",
  "Contact Asad",
];

const INITIAL_MESSAGE = {
  sender: "bot",
  text: "Hello! 👋 I'm Asad's AI Assistant. Ask me about his skills, projects (Genetix, PathCraft, EduAccess), WhatBytes experience, DSA stats, or how to contact him.",
  links: [],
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
    q.includes("hello") ||
    q.includes("hi") ||
    q.includes("hey") ||
    q.includes("namaste") ||
    q.includes("salam")
  ) {
    return {
      text: "Hello! 👋 I'm Asad's AI Assistant. Ask me anything about Mohd Asad Ansari's projects, skills, WhatBytes experience, or DSA achievements.",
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
      text: "Asad has solved 1011+ problems on LeetCode (Ninja_ansari) and 1000+ DSA problems overall across LeetCode, GeeksforGeeks, HackerRank, and Codeforces. He is also a Coder of the Month (2nd), Coder of the Session (3rd), and S3 Hackathon 2nd Position winner.",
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

  if (q.includes("about asad") || q.includes("who is asad")) {
    return {
      text: "Mohd Asad Ansari is a 2026 Computer Science Engineer (GLA University) and Full-Stack Software Developer with 1+ year of experience across Next.js, React, TypeScript, Node.js, and Django.",
      links: [{ label: "View Experience", to: "/experience" }],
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
  const [showHint, setShowHint] = useState(true);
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
        { sender: "bot", text: reply.text, links: reply.links || [] },
      ]);
      setIsTyping(false);
    }, 340);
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
              placeholder={listening ? "Listening..." : "Ask about Asad..."}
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
        {!isOpen && showHint && (
          <button
            type="button"
            className="copilot-hint"
            onClick={() => {
              setIsOpen(true);
              setShowHint(false);
            }}
          >
            Ask my AI assistant 👋
          </button>
        )}

        <button
          type="button"
          className="copilot-fab"
          onClick={() => {
            setIsOpen((prev) => !prev);
            setShowHint(false);
          }}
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
