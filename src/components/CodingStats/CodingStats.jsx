import React, { useEffect, useState } from "react";
import "./CodingStats.css";

const CodingStats = () => {
  const [lc, setLc] = useState({
    totalSolved: 1011,
    easySolved: 409,
    mediumSolved: 528,
    hardSolved: 74,
  });

  const [gh, setGh] = useState({
    publicRepos: 40,
    commits: 563,
  });

  useEffect(() => {
    let active = true;

    // Fetch live LeetCode stats for Ninja_ansari
    fetch("https://leetcode-api-faisalshohag.vercel.app/Ninja_ansari")
      .then((res) => res.json())
      .then((data) => {
        if (active && data && typeof data.totalSolved === "number") {
          setLc({
            totalSolved: data.totalSolved,
            easySolved: data.easySolved ?? 409,
            mediumSolved: data.mediumSolved ?? 528,
            hardSolved: data.hardSolved ?? 74,
          });
        }
      })
      .catch(() => {});

    // Fetch live GitHub repos & total commits/contributions for asad-as1
    Promise.all([
      fetch("https://api.github.com/users/asad-as1").then((r) => r.json()),
      fetch("https://github-contributions-api.jogruber.de/v4/asad-as1?y=all").then(
        (r) => r.json()
      ),
    ])
      .then(([user, contrib]) => {
        if (!active) return;
        const repoCount =
          typeof user?.public_repos === "number" ? user.public_repos : 40;
        const totalCommits = contrib?.total
          ? Object.values(contrib.total).reduce((a, b) => a + b, 0)
          : 563;
        setGh({
          publicRepos: repoCount,
          commits: totalCommits || 563,
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="coding-stats-card glass-card">
      <div className="cs-header">
        <div>
          <h3>Live LeetCode &amp; GitHub</h3>
          <p>Problem solving &amp; commit activity</p>
        </div>
        <div className="cs-links">
          <a
            href="https://leetcode.com/u/Ninja_ansari/"
            target="_blank"
            rel="noopener noreferrer"
            className="cs-pill-link"
          >
            LeetCode &#8599;
          </a>
          <a
            href="https://github.com/asad-as1"
            target="_blank"
            rel="noopener noreferrer"
            className="cs-pill-link"
          >
            GitHub (asad-as1) &#8599;
          </a>
        </div>
      </div>

      <div className="cs-grid">
        <div className="cs-metric">
          <strong>{lc.totalSolved}+</strong>
          <span>LeetCode Solved</span>
        </div>
        <div className="cs-metric">
          <strong>
            {lc.easySolved} / {lc.mediumSolved} / {lc.hardSolved}
          </strong>
          <span>Easy / Med / Hard</span>
        </div>
        <div className="cs-metric">
          <strong>{gh.publicRepos}</strong>
          <span>Public Repositories</span>
        </div>
        <div className="cs-metric">
          <strong>{gh.commits}+</strong>
          <span>GitHub Commits</span>
        </div>
      </div>
    </div>
  );
};

export default CodingStats;
