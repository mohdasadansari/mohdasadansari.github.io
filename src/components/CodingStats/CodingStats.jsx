import React, { useEffect, useState } from "react";
import "./CodingStats.css";

const CodingStats = () => {
  const [lc, setLc] = useState({
    totalSolved: 520,
    easySolved: 210,
    mediumSolved: 250,
    hardSolved: 60,
    loaded: false,
  });

  const [gh, setGh] = useState({
    publicRepos: 40,
    stars: 18,
    loaded: false,
  });

  useEffect(() => {
    let active = true;

    // Fetch live LeetCode stats for Ninja_ansari
    fetch("https://leetcode-stats-api.herokuapp.com/Ninja_ansari")
      .then((res) => res.json())
      .then((data) => {
        if (active && data && data.status === "success") {
          setLc({
            totalSolved: data.totalSolved ?? 520,
            easySolved: data.easySolved ?? 210,
            mediumSolved: data.mediumSolved ?? 250,
            hardSolved: data.hardSolved ?? 60,
            loaded: true,
          });
        }
      })
      .catch(() => {});

    // Fetch live GitHub repo & star counts for asad-as1
    Promise.all([
      fetch("https://api.github.com/users/asad-as1").then((r) => r.json()),
      fetch("https://api.github.com/users/asad-as1/repos?per_page=100").then(
        (r) => r.json()
      ),
    ])
      .then(([user, repos]) => {
        if (!active) return;
        const repoCount =
          typeof user?.public_repos === "number" ? user.public_repos : 40;
        const totalStars = Array.isArray(repos)
          ? repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)
          : 18;
        setGh({
          publicRepos: repoCount,
          stars: totalStars,
          loaded: true,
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
          <p>Problem solving &amp; open-source repositories</p>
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
          <strong>{gh.stars}</strong>
          <span>GitHub Stars</span>
        </div>
      </div>
    </div>
  );
};

export default CodingStats;
