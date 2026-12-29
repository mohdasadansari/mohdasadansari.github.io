import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { projectsData } from "../../data/projectsData";
import "./PortfolioCopilot.css";

const STORE_KEY = "asad_ai_chat_v1";
const CHAT_THEME_KEY = "asad_ai_theme";
const CHAT_LANG_KEY = "asad_ai_lang";

const LANGS = [
  { code: "auto", label: "🌐 Auto", speech: "en-IN" },
  { code: "en", label: "English", speech: "en-IN" },
  { code: "hi", label: "हिन्दी", speech: "hi-IN" },
  { code: "hinglish", label: "Hinglish", speech: "en-IN" },
];

const QUICK_CHIPS = [
  { label: "💼 Hire Me", prompt: "hire me", isHire: true },
  { label: "About Asad", prompt: "Tell me about Asad" },
  { label: "Skills", prompt: "What are his skills?" },
  { label: "Projects", prompt: "Show me his projects" },
  { label: "✨ Recommend a project", prompt: "Recommend a project" },
  { label: "Experience", prompt: "What is his work experience?" },
  { label: "Education", prompt: "What is his education?" },
  { label: "DSA & LeetCode", prompt: "Tell me about his DSA and LeetCode stats" },
  { label: "Contact", prompt: "How can I contact him?" },
];

const PROJECT_ALIASES = {
  genetix: ["genetix", "website builder", "ai builder", "prompt to website"],
  pathcraft: ["pathcraft", "pathfinder", "path finder", "dijkstra", "astar", "bfs", "dfs", "maze"],
  eduaccess: ["eduaccess", "edu access", "recall", "revision", "semantic"],
  blogbuddy: ["blogbuddy", "blog buddy", "megablog", "mega blog", "blogging"],
  iplcrux: ["iplcrux", "ipl crux", "ipl", "cricket"],
  stayease: ["stayease", "stay ease", "wanderlust", "hotel", "booking"],
  addressbook: ["addressbook", "address book", "contacts app"],
  portfolio: ["this portfolio", "portfolio project"],
  "shopping-cart": ["shopping cart", "shopping-cart", "ecommerce", "cart"],
  "weather-app": ["weather app", "weather-app", "weather", "forecast"],
  "bubble-changer": ["bubble changer", "bubble-changer", "bubble", "game"],
};

const SKILL_CONTEXT = [
  {
    name: "Next.js",
    keys: ["nextjs", "next"],
    detail: "Used in Genetix (multi-model AI website builder) and production frontend interfaces at WhatBytes.",
  },
  {
    name: "React.js",
    keys: ["reactjs", "react"],
    detail: "Core frontend framework across Genetix, EduAccess, BlogBuddy, IplCrux, and WhatBytes.",
  },
  {
    name: "TypeScript",
    keys: ["typescript", "ts"],
    detail: "Used in production systems at WhatBytes for type-safe full-stack engineering.",
  },
  {
    name: "Node.js & Express",
    keys: ["nodejs", "node", "express", "expressjs"],
    detail: "Backend runtime powering Genetix, EduAccess, StayEase, and RESTful APIs at WhatBytes.",
  },
  {
    name: "Django & Python",
    keys: ["django", "python"],
    detail: "Used at WhatBytes for backend APIs, database optimization, and system stability.",
  },
  {
    name: "Socket.io",
    keys: ["socketio", "socket", "websocket", "websockets", "realtime"],
    detail: "Engineered real-time bidirectional workflows in Genetix and slashed support latency by 60% at WhatBytes.",
  },
  {
    name: "Razorpay & Payments",
    keys: ["razorpay", "payment", "payments", "webhook"],
    detail: "Integrated Razorpay with secure webhook signature verification at WhatBytes, cutting payment failures by 35%.",
  },
  {
    name: "MongoDB & SQLite",
    keys: ["mongodb", "mongo", "sqlite", "sql", "database", "dbms"],
    detail: "Primary databases across Genetix, EduAccess, StayEase, and WhatBytes (300+ DAU).",
  },
  {
    name: "Gemini AI / LLMs",
    keys: ["gemini", "openai", "groq", "llm", "llms"],
    detail: "Built multi-provider LLM fallback routing in Genetix and semantic recall scoring in EduAccess.",
  },
];

const INTERESTS = [
  {
    label: "AI & LLMs",
    keys: ["ai", "llm", "llms", "gemini", "openai", "genai", "generative"],
    picks: ["genetix", "eduaccess"],
  },
  {
    label: "Full-Stack MERN / Next.js",
    keys: ["full stack", "fullstack", "mern", "nextjs", "react", "node", "backend", "web"],
    picks: ["genetix", "blogbuddy", "stayease"],
  },
  {
    label: "Algorithms & DSA",
    keys: ["algorithm", "algorithms", "dsa", "graph", "dijkstra", "visualizer"],
    picks: ["pathcraft"],
  },
  {
    label: "Frontend & UI",
    keys: ["frontend", "ui", "css", "javascript", "interactive"],
    picks: ["pathcraft", "iplcrux", "weather-app"],
  },
];

const FOLLOW_POOL = [
  { id: "projects", label: "Explore Projects", prompt: "Show me his projects" },
  { id: "experience", label: "WhatBytes Experience", prompt: "What is his work experience?" },
  { id: "skills", label: "Core Tech Stack", prompt: "What are his skills?" },
  { id: "dsa", label: "DSA & LeetCode", prompt: "Tell me about his DSA and LeetCode stats" },
  { id: "education", label: "Education", prompt: "What is his education?" },
  { id: "hire", label: "💼 Hire Me", prompt: "hire me" },
  { id: "recommend", label: "✨ Recommend a project", prompt: "Recommend a project" },
];

const dayGreeting = (lang = "en") => {
  if (lang === "hi") return "नमस्ते!";
  if (lang === "hinglish") return "Namaste!";
  const hr = new Date().getHours();
  if (hr >= 5 && hr < 12) return "Good morning!";
  if (hr >= 12 && hr < 17) return "Good afternoon!";
  return "Good evening!";
};

const normalize = (text) =>
  ` ${String(text)
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/next\.js/g, "nextjs")
    .replace(/react\.js/g, "reactjs")
    .replace(/socket\.io/g, "socketio")
    .replace(/node\.js/g, "nodejs")
    .replace(/express\.js/g, "expressjs")
    .replace(/[^a-z0-9+#*]+/g, " ")
    .trim()} `;

const hasKeyword = (norm, tokens, key) => {
  if (key.includes(" ")) return norm.includes(` ${key} `);
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === key) return true;
    if (
      key.length >= 5 &&
      tokens[i].startsWith(key) &&
      tokens[i].length - key.length <= 3
    ) {
      return true;
    }
  }
  return false;
};

const pickFollowUps = (currentTopicId, askedSet) => {
  const next = [];
  for (const item of FOLLOW_POOL) {
    if (item.id !== currentTopicId && !askedSet.has(item.id)) {
      next.push(item);
    }
    if (next.length >= 3) break;
  }
  if (next.length < 2) {
    for (const item of FOLLOW_POOL) {
      if (item.id !== currentTopicId && !next.some((n) => n.id === item.id)) {
        next.push(item);
      }
      if (next.length >= 3) break;
    }
  }
  return next;
};

const formatProjectReply = (p, askedSet) => {
  const links = [{ label: "View Full Details", to: `/projects/${p.slug}` }];
  if (p.link && p.link.startsWith("http")) {
    links.push({ label: "Live Project", href: p.link });
  }
  if (p.github) {
    links.push({ label: "GitHub", href: p.github });
  }

  // Suggest next 2 projects in list
  const idx = projectsData.findIndex((item) => item.slug === p.slug);
  const nextProjects = [
    projectsData[(idx + 1) % projectsData.length],
    projectsData[(idx + 2) % projectsData.length],
  ];
  const followUps = [
    ...nextProjects.map((np) => ({
      label: `Next: ${np.topic}`,
      prompt: `Tell me about ${np.topic}`,
    })),
    ...pickFollowUps(`p-${p.slug}`, askedSet).slice(0, 1),
  ];

  return {
    topicId: `p-${p.slug}`,
    text: `${p.topic} (${p.category}) — ${p.summary}`,
    sections: [
      { title: "Problem Solved", body: p.problemSolved },
      { title: "Tech Stack", body: p.techStack.join(" · ") },
      { title: "Key Features", list: p.keyFeatures },
      { title: "Impact", list: p.impactStats },
    ],
    links,
    followUps,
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

const generateReply = (rawQuery, askedSet, lang = "auto") => {
  const norm = normalize(rawQuery);
  const tokens = norm.trim().split(" ").filter(Boolean);

  if (!tokens.length) {
    return {
      topicId: "empty",
      text:
        lang === "hi"
          ? "कृपया असद के प्रोजेक्ट्स, स्किल्स या अनुभव के बारे में कोई सवाल लिखें।"
          : lang === "hinglish"
          ? "Please Asad ke projects, skills ya experience ke baare mein koi sawal likhein!"
          : "Please type a question about Asad's projects, skills, or experience!",
      links: [],
      followUps: pickFollowUps("empty", askedSet),
    };
  }

  // Date / time helper
  if (
    ["date", "today", "time", "day"].some((w) => hasKeyword(norm, tokens, w)) &&
    !hasKeyword(norm, tokens, "update")
  ) {
    const now = new Date();
    return {
      topicId: "datetime",
      text: `Today is ${now.toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })} (${now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })}).`,
      links: [],
      followUps: pickFollowUps("datetime", askedSet),
    };
  }

  // 1. Greetings / Thanks
  if (
    ["hi", "hello", "hey", "hii", "namaste", "salam", "assalamualaikum"].some((w) =>
      hasKeyword(norm, tokens, w)
    ) ||
    norm.includes(" good morning ") ||
    norm.includes(" good evening ") ||
    norm.includes(" good afternoon ")
  ) {
    const greetText =
      lang === "hi"
        ? `${dayGreeting("hi")} 👋 मैं असद का AI असिस्टेंट हूँ। आप मुझसे उनके प्रोजेक्ट्स (Genetix, PathCraft, EduAccess), WhatBytes अनुभव, DSA स्टैट्स या संपर्क के बारे में पूछ सकते हैं।`
        : lang === "hinglish"
        ? `${dayGreeting("hinglish")} 👋 Main Asad ka AI Assistant hoon. Aap mujhse unke projects (Genetix, PathCraft, EduAccess), WhatBytes experience, DSA stats ya contact ke baare mein puch sakte hain.`
        : `${dayGreeting()} 👋 I'm Asad's AI Assistant. Ask me about his projects (Genetix, PathCraft, EduAccess), WhatBytes experience, DSA stats, or how to hire him.`;

    return {
      topicId: "greeting",
      text: greetText,
      links: [{ label: "Explore Projects", to: "/projects" }],
      followUps: pickFollowUps("greeting", askedSet),
    };
  }

  if (
    ["thanks", "thank", "thankyou", "shukriya", "dhanyavad", "awesome", "great", "nice"].some((w) =>
      hasKeyword(norm, tokens, w)
    )
  ) {
    return {
      topicId: "thanks",
      text: "You're welcome! 😊 Let me know if you'd like to explore any project or reach out to Asad.",
      links: [],
      followUps: pickFollowUps("thanks", askedSet),
    };
  }

  // 2. Specific Project Match (weighted / exact alias check)
  for (const project of projectsData) {
    const aliases = PROJECT_ALIASES[project.slug] || [];
    if (
      hasKeyword(norm, tokens, project.topic.toLowerCase()) ||
      hasKeyword(norm, tokens, project.slug.toLowerCase()) ||
      aliases.some((alias) => hasKeyword(norm, tokens, alias))
    ) {
      return formatProjectReply(project, askedSet);
    }
  }

  // 3. Project Recommendation Flow
  if (
    ["recommend", "recommendation", "suggest", "suggestion", "which project", "best project", "top project"].some(
      (k) => hasKeyword(norm, tokens, k)
    )
  ) {
    for (const interest of INTERESTS) {
      if (interest.keys.some((k) => hasKeyword(norm, tokens, k))) {
        const picked = interest.picks
          .map((slug) => projectsData.find((p) => p.slug === slug))
          .filter(Boolean);

        return {
          topicId: "recommend",
          text: `For ${interest.label}, here are Asad's top recommended projects:`,
          sections: [
            {
              title: "Recommended Builds",
              list: picked.map((p) => `${p.topic}: ${p.summary}`),
            },
          ],
          links: picked.map((p) => ({
            label: `Open ${p.topic}`,
            to: `/projects/${p.slug}`,
          })),
          followUps: pickFollowUps("recommend", askedSet),
        };
      }
    }

    return {
      topicId: "recommend",
      text: "Happy to suggest one! ✨ What area are you most interested in?",
      links: [],
      followUps: INTERESTS.map((it) => ({
        label: it.label,
        prompt: `Recommend a project for ${it.label}`,
      })),
    };
  }

  // 4. Hire Me / Contact / Resume
  if (
    ["hire", "hiring", "recruit", "recruiter", "available", "opportunity", "contact", "email", "mail", "reach", "connect", "message", "linkedin", "resume", "cv", "sampark"].some(
      (k) => hasKeyword(norm, tokens, k)
    )
  ) {
    return {
      topicId: "hire",
      text: "💼 Hire Mohd Asad Ansari — 2026 Computer Science Engineer (GLA University) with 1+ year of full-stack production experience in Next.js, React, TypeScript, Node.js, and Django, plus 1011+ LeetCode problems solved.",
      sections: [
        {
          title: "Why Asad Fits SDE & Full-Stack Roles",
          list: [
            "Production backend & frontend experience at WhatBytes (300+ DAU, -35% payment failures, -60% Socket.io latency)",
            "Built & deployed multi-LLM SaaS app Genetix (genetix.studio) and pure JS PathCraft (pathcraft-anx.netlify.app)",
            "Strong DSA foundation: 1011+ LeetCode solved & 3x Hackathon Winner",
          ],
        },
      ],
      links: [
        { label: "💬 Send a message", to: "/contact" },
        { label: "in LinkedIn", href: "https://www.linkedin.com/in/asad-as2/" },
        { label: "GitHub", href: "https://github.com/asad-as1" },
        {
          label: "📄 Resume",
          href: "https://drive.google.com/file/d/1WCq0TV85ZPWoQ82i5ngrCRksKDpeVvZA/view?usp=sharing",
        },
      ],
      followUps: pickFollowUps("hire", askedSet),
    };
  }

  // 5. General Projects List
  if (
    ["project", "projects", "built", "build", "made", "apps", "kya banaya"].some((k) =>
      hasKeyword(norm, tokens, k)
    )
  ) {
    return {
      topicId: "projects",
      text: "Here are Asad's featured projects (ask me about any specific project name for full details & links):",
      sections: [
        {
          title: "Top Featured Projects",
          list: [
            "Genetix — Multi-model AI Website Builder (genetix.studio)",
            "PathCraft — Dijkstra/A*/BFS/DFS Visualizer (pathcraft-anx.netlify.app)",
            "EduAccess — AI Semantic Recall & Study Platform",
            "BlogBuddy — Full-Stack Blogging Platform",
            "IplCrux — Cricket Analytics & Insights",
          ],
        },
      ],
      links: [
        { label: "Browse All 11 Projects", to: "/projects" },
        { label: "Genetix Details", to: "/projects/genetix" },
        { label: "PathCraft Details", to: "/projects/pathcraft" },
      ],
      followUps: pickFollowUps("projects", askedSet),
    };
  }

  // 6. Specific Skill Question
  const matchedSkills = SKILL_CONTEXT.filter((s) =>
    s.keys.some((k) => hasKeyword(norm, tokens, k))
  );
  if (matchedSkills.length > 0) {
    return {
      topicId: "skills",
      text: `Yes! Asad works with ${matchedSkills.map((s) => s.name).join(", ")}:`,
      sections: matchedSkills.slice(0, 3).map((s) => ({
        title: s.name,
        body: s.detail,
      })),
      links: [{ label: "See Projects in Action", to: "/projects" }],
      followUps: pickFollowUps("skills", askedSet),
    };
  }

  // 7. Experience / WhatBytes
  if (
    ["whatbytes", "experience", "intern", "work", "company", "impact", "job"].some((k) =>
      hasKeyword(norm, tokens, k)
    )
  ) {
    return {
      topicId: "experience",
      text: "Full-Stack Developer @ WhatBytes (Sep 2025 – Dec 2026):",
      sections: [
        {
          title: "Key Engineering Impact",
          list: [
            "Resolved DB querying, filtering & sorting bottlenecks across 300+ daily active users",
            "Integrated Razorpay webhooks & signature verification (-35% transaction failures)",
            "Built end-to-end JWT + SMS OTP authentication for 500+ user registrations",
            "Engineered real-time Socket.io workflows between POS & admin dashboard (-60% latency)",
          ],
        },
        {
          title: "Tech Stack",
          body: "TypeScript · Django · SQLite · Next.js · React · Node.js · MongoDB · Express · Socket.io · Razorpay",
        },
      ],
      links: [{ label: "Full Experience Page", to: "/experience" }],
      followUps: pickFollowUps("experience", askedSet),
    };
  }

  // 8. Core Skills Overview
  if (
    ["skill", "skills", "stack", "tech", "technologies", "language", "languages"].some((k) =>
      hasKeyword(norm, tokens, k)
    )
  ) {
    return {
      topicId: "skills",
      text: "Asad's Core Engineering Stack:",
      sections: [
        { title: "Frontend", body: "Next.js, React.js, TypeScript, JavaScript, Tailwind CSS, Framer Motion" },
        { title: "Backend & DB", body: "Node.js, Express.js, Django, Python, Java, MongoDB, SQLite, Socket.io, JWT" },
        { title: "AI & Integrations", body: "Gemini AI, Groq, OpenAI, Razorpay Webhooks, Firebase, Git/GitHub" },
      ],
      links: [{ label: "Explore Projects", to: "/projects" }],
      followUps: pickFollowUps("skills", askedSet),
    };
  }

  // 9. DSA / LeetCode / Achievements
  if (
    ["dsa", "leetcode", "gfg", "codeforces", "coding", "achievement", "achievements", "award", "hackathon", "prize"].some(
      (k) => hasKeyword(norm, tokens, k)
    )
  ) {
    return {
      topicId: "dsa",
      text: "DSA & Competitive Programming Highlights:",
      sections: [
        {
          title: "Live Stats & Awards",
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
        { label: "Achievements", to: "/achievements" },
        { label: "LeetCode", href: "https://leetcode.com/u/Ninja_ansari/" },
      ],
      followUps: pickFollowUps("dsa", askedSet),
    };
  }

  // 10. Education
  if (
    ["education", "college", "university", "gla", "degree", "graduat", "school", "12th", "10th"].some((k) =>
      hasKeyword(norm, tokens, k)
    )
  ) {
    return {
      topicId: "education",
      text: "Education Background:",
      sections: [
        {
          title: "B.Tech in Computer Science (2022 – 2026)",
          body: "GLA University, Mathura — First Division with Honours. Core focus: DSA, OOPS, OS, DBMS, Computer Networks, Cloud Computing & Software Engineering.",
        },
      ],
      links: [{ label: "Education Details", to: "/education" }],
      followUps: pickFollowUps("education", askedSet),
    };
  }

  // 11. About Asad / Site features
  if (
    ["about", "who", "asad", "site", "website", "feature", "theme", "3d"].some((k) =>
      hasKeyword(norm, tokens, k)
    )
  ) {
    return {
      topicId: "about",
      text: "Mohd Asad Ansari is a 2026 Computer Science Engineer (GLA University) and Full-Stack Software Developer with 1+ year of experience across Next.js, React, TypeScript, Node.js, and Django. This portfolio features a Spline 3D avatar, Visual Studio themes & canvas backdrops, Ctrl+K navigator, Dev Terminal, and this AI Assistant.",
      links: [
        { label: "Work Experience", to: "/experience" },
        { label: "Browse Projects", to: "/projects" },
      ],
      followUps: pickFollowUps("about", askedSet),
    };
  }

  // Graceful fallback
  return {
    topicId: "fallback",
    text: "Sorry, I couldn't find an exact match for that in Asad's profile. 🙂 You can ask about any project (Genetix, PathCraft, EduAccess, BlogBuddy, IplCrux), his WhatBytes experience, tech stack, DSA stats, or click Hire Me below!",
    links: [
      { label: "Browse All Projects", to: "/projects" },
      { label: "💼 Hire / Contact Asad", to: "/contact" },
    ],
    followUps: pickFollowUps("fallback", askedSet),
  };
};

const getInitialMessages = () => {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [
    {
      sender: "bot",
      text: `${dayGreeting()} 👋 I'm Asad's AI Assistant. Ask me about his skills, any project (Genetix, PathCraft, EduAccess...), WhatBytes experience, DSA stats, or how to hire him.`,
      links: [],
      followUps: [],
    },
  ];
};

const PortfolioCopilot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [chatTheme, setChatTheme] = useState(() => {
    try {
      return localStorage.getItem(CHAT_THEME_KEY) || "auto";
    } catch {
      return "auto";
    }
  });
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(CHAT_LANG_KEY) || "auto";
    } catch {
      return "auto";
    }
  });
  const [messages, setMessages] = useState(getInitialMessages);

  const askedRef = useRef(new Set());
  const navigate = useNavigate();
  const bottomRef = useRef(null);
  const recognizerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_THEME_KEY, chatTheme);
    } catch {
      // ignore
    }
  }, [chatTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  const sendPrompt = (queryText) => {
    const trimmed = String(queryText || "").trim();
    if (!trimmed || isTyping) return;

    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateReply(trimmed, askedRef.current, lang);
      if (reply.topicId) askedRef.current.add(reply.topicId);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: reply.text,
          sections: reply.sections || [],
          links: reply.links || [],
          followUps: reply.followUps || [],
        },
      ]);
      setIsTyping(false);
    }, 300);
  };

  useEffect(() => {
    window.openAsadAI = (question) => {
      setIsOpen(true);
      if (question) {
        setTimeout(() => sendPrompt(question), 80);
      }
    };
    return () => {
      delete window.openAsadAI;
    };
  });

  const handleClearChat = () => {
    if (isTyping) return;
    askedRef.current.clear();
    const fresh = [
      {
        sender: "bot",
        text: `${dayGreeting()} 👋 Chat cleared! Ask me about Asad's projects, skills, WhatBytes experience, or how to hire him.`,
        links: [],
        followUps: [],
      },
    ];
    setMessages(fresh);
    try {
      sessionStorage.removeItem(STORE_KEY);
    } catch {
      // ignore
    }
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
    const activeLang = LANGS.find((l) => l.code === lang) || LANGS[0];
    rec.lang = activeLang.speech || "en-IN";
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

  const isPanelLight =
    chatTheme === "light" ||
    (chatTheme === "auto" &&
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("light"));

  const toggleChatTheme = () => {
    setChatTheme(isPanelLight ? "dark" : "light");
  };

  return (
    <div className="copilot-root">
      {isOpen && (
        <div
          className={`copilot-panel glass-card ${isPanelLight ? "copilot-panel-light" : "copilot-panel-dark"}`}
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
              <select
                className="copilot-lang-select"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label="Reply language"
                title="Reply language"
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="copilot-hbtn"
                onClick={toggleChatTheme}
                title={isPanelLight ? "Switch chat to dark mode" : "Switch chat to light mode"}
                aria-label="Toggle chat theme"
              >
                {isPanelLight ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.5 14.6A8.5 8.5 0 019.4 3.5a8.5 8.5 0 1011.1 11.1z" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4.5" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </svg>
                )}
              </button>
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

                {msg.followUps && msg.followUps.length > 0 && (
                  <div className="copilot-follow-row">
                    {msg.followUps.map((fu, fIdx) => (
                      <button
                        key={fIdx}
                        type="button"
                        className="copilot-follow-chip"
                        onClick={() => sendPrompt(fu.prompt)}
                      >
                        {fu.label}
                      </button>
                    ))}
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
                key={chip.label}
                type="button"
                className={`copilot-chip ${chip.isHire ? "copilot-chip-hire" : ""}`}
                onClick={() => sendPrompt(chip.prompt)}
              >
                {chip.label}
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
