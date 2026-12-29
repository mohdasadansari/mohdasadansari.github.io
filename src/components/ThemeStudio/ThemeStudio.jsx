import React, { useEffect, useRef, useState } from "react";
import "./ThemeStudio.css";

export const ACCENT_THEMES = [
  {
    id: "nebula",
    name: "Nebula Violet",
    primary: "#a855f7",
    secondary: "#ec4899",
    tertiary: "#3b82f6",
    accentText: "#c084fc",
    lightPrimary: "#8b5cf6",
    lightAccentText: "#7c3aed",
  },
  {
    id: "cyber",
    name: "Cyber Teal",
    primary: "#06b6d4",
    secondary: "#3b82f6",
    tertiary: "#10b981",
    accentText: "#22d3ee",
    lightPrimary: "#0891b2",
    lightAccentText: "#0e7490",
  },
  {
    id: "solaris",
    name: "Solaris Gold",
    primary: "#f59e0b",
    secondary: "#f97316",
    tertiary: "#eab308",
    accentText: "#fbbf24",
    lightPrimary: "#d97706",
    lightAccentText: "#b45309",
  },
  {
    id: "crimson",
    name: "Crimson Pulse",
    primary: "#f43f5e",
    secondary: "#ec4899",
    tertiary: "#a855f7",
    accentText: "#fb7185",
    lightPrimary: "#e11d48",
    lightAccentText: "#be123c",
  },
];

export const BG_EFFECTS = [
  { id: "clean", name: "Clean" },
  { id: "starfield", name: "Starfield Warp" },
  { id: "neural", name: "Neural Mesh" },
  { id: "aurora", name: "Aurora Waves" },
];

const ACCENT_KEY = "asad_accent_theme";
const BG_KEY = "asad_bg_effect";

const hexToRgb = (hex) => {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const applyAccentCss = (themeObj) => {
  const root = document.documentElement;
  const isLight = root.classList.contains("light");
  const primary = isLight ? themeObj.lightPrimary : themeObj.primary;
  const accentText = isLight ? themeObj.lightAccentText : themeObj.accentText;
  const [r, g, b] = hexToRgb(primary);

  root.style.setProperty("--neon-purple", primary);
  root.style.setProperty("--neon-pink", themeObj.secondary);
  root.style.setProperty("--neon-blue", themeObj.tertiary);
  root.style.setProperty("--text-accent", accentText);
  root.style.setProperty(
    "--scroll-btn-bg",
    isLight ? `rgba(${r}, ${g}, ${b}, 0.16)` : `rgba(${r}, ${g}, ${b}, 0.5)`
  );
  root.style.setProperty(
    "--scroll-btn-hover",
    isLight ? `rgba(${r}, ${g}, ${b}, 0.28)` : `rgba(${r}, ${g}, ${b}, 0.8)`
  );
  root.style.setProperty(
    "--scroll-btn-text",
    isLight ? primary : "#ffffff"
  );
};

const ThemeStudio = ({ isOpen, onClose }) => {
  const [accentId, setAccentId] = useState(
    () => localStorage.getItem(ACCENT_KEY) || "nebula"
  );
  const [bgId, setBgId] = useState(
    () => localStorage.getItem(BG_KEY) || "neural"
  );
  const canvasRef = useRef(null);

  useEffect(() => {
    const chosen =
      ACCENT_THEMES.find((t) => t.id === accentId) || ACCENT_THEMES[0];
    applyAccentCss(chosen);
    localStorage.setItem(ACCENT_KEY, chosen.id);

    const observer = new MutationObserver(() => applyAccentCss(chosen));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [accentId]);

  useEffect(() => {
    localStorage.setItem(BG_KEY, bgId);
  }, [bgId]);

  // Animated background canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (bgId === "clean" || reducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let rafId = null;

    const chosen =
      ACCENT_THEMES.find((t) => t.id === accentId) || ACCENT_THEMES[0];
    const [r, g, b] = hexToRgb(chosen.primary);
    const [r2, g2, b2] = hexToRgb(chosen.secondary);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    // Prepare particles/stars depending on mode
    const isMobile = width < 768;
    const count = bgId === "starfield" ? (isMobile ? 55 : 100) : isMobile ? 28 : 52;
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * width,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      size: Math.random() * 1.8 + 0.8,
    }));

    let tick = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.classList.contains("light");
      const alphaBase = isLight ? 0.22 : 0.42;

      if (bgId === "starfield") {
        const cx = width / 2;
        const cy = height / 2;
        for (let i = 0; i < nodes.length; i++) {
          const s = nodes[i];
          s.z -= 1.8;
          if (s.z <= 1) {
            s.x = Math.random() * width;
            s.y = Math.random() * height;
            s.z = width;
          }
          const k = 260 / s.z;
          const px = (s.x - cx) * k + cx;
          const py = (s.y - cy) * k + cy;
          if (px >= 0 && px <= width && py >= 0 && py <= height) {
            const radius = Math.max(0.6, (1 - s.z / width) * 2.5);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alphaBase})`;
            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (bgId === "neural") {
        const maxDist = isMobile ? 95 : 135;
        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alphaBase})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j++) {
            const q = nodes[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);
            if (dist < maxDist) {
              const lineAlpha = (1 - dist / maxDist) * (isLight ? 0.14 : 0.22);
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${lineAlpha})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      } else if (bgId === "aurora") {
        tick += 0.012;
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          const waveY = height * (0.3 + w * 0.22);
          ctx.moveTo(0, waveY);
          for (let x = 0; x <= width; x += 28) {
            const y =
              waveY +
              Math.sin(x * 0.004 + tick + w * 1.4) * 38 +
              Math.cos(x * 0.002 - tick * 0.7) * 24;
            ctx.lineTo(x, y);
          }
          const grad = ctx.createLinearGradient(0, 0, width, 0);
          grad.addColorStop(
            0,
            `rgba(${r}, ${g}, ${b}, ${isLight ? 0.1 : 0.16})`
          );
          grad.addColorStop(
            1,
            `rgba(${r2}, ${g2}, ${b2}, ${isLight ? 0.08 : 0.14})`
          );
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [bgId, accentId]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="theme-studio-canvas"
        aria-hidden="true"
      />

      {isOpen && (
        <div className="theme-studio-backdrop" onClick={onClose}>
          <div
            className="theme-studio-popover glass-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Visual Studio"
          >
            <div className="ts-header">
              <div>
                <h3>Visual Studio</h3>
                <p>Customize accent palette &amp; live backdrop</p>
              </div>
              <button
                type="button"
                className="ts-close"
                onClick={onClose}
                aria-label="Close Visual Studio"
              >
                &times;
              </button>
            </div>

            <div className="ts-section">
              <span className="ts-label">Accent Palette</span>
              <div className="ts-grid">
                {ACCENT_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`ts-chip ${accentId === t.id ? "active" : ""}`}
                    onClick={() => setAccentId(t.id)}
                  >
                    <span
                      className="ts-dot"
                      style={{
                        background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})`,
                      }}
                    />
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="ts-section">
              <span className="ts-label">Canvas Backdrop</span>
              <div className="ts-grid">
                {BG_EFFECTS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    className={`ts-chip ${bgId === bg.id ? "active" : ""}`}
                    onClick={() => setBgId(bg.id)}
                  >
                    {bg.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ThemeStudio;
