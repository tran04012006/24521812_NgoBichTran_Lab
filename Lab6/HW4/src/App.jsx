import { useMemo, useState } from "react";

import { teams, recentResults, fanReactions } from "./data";
import {
  SAFE_POSITIONS,
  calculatePoints,
  calculateGoalDifference,
  calculateLosingStreak,
  calculateRelegationGap,
  sortStandings
} from "./utils";

const MAN_DAN = "Man Dan FC";

function StatCard({ title, value, subtitle }) {
  return (
    <div className="stat-card">
      <p className="stat-title">{title}</p>
      <h2>{value}</h2>
      <p className="stat-subtitle">{subtitle}</p>
    </div>
  );
}

function FanReactions({ reactions }) {
  return (
    <div className="reaction-list">
      {reactions.map((reaction) => (
        <div className="reaction-card" key={reaction.id}>
          <div className="avatar">{reaction.username.charAt(0)}</div>

          <div>
            <h4>{reaction.username}</h4>
            <p>{reaction.comment}</p>
            <p className="reaction-likes">👍 {reaction.likes} reactions</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function RecentForm({ results }) {
  return (
    <div className="form-list">
      {results.map((result, index) => (
        <span key={index} className={`form-badge ${result.toLowerCase()}`}>
          {result}
        </span>
      ))}
    </div>
  );
}

function StandingsTable({ standings }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Club</th>
            <th>MP</th>
            <th>W</th>
            <th>D</th>
            <th>L</th>
            <th>GF</th>
            <th>GA</th>
            <th>GD</th>
            <th>Pts</th>
          </tr>
        </thead>

        <tbody>
          {standings.map((team, index) => {
            const points = calculatePoints(team);
            const goalDifference = calculateGoalDifference(team);
            const isRelegationZone = index >= SAFE_POSITIONS;

            return (
              <tr
                key={team.id}
                className={`${isRelegationZone ? "relegation-row" : ""} ${
                  team.name === "Man Dan FC" ? "highlight-row" : ""
                }`}
              >
                <td>{index + 1}</td>

                <td className="club-name">
                  {team.name}
                  {team.name === "Man Dan FC" && (
                    <span className="team-label">YOUR TEAM</span>
                  )}
                </td>

                <td>{team.played}</td>
                <td>{team.won}</td>
                <td>{team.drawn}</td>
                <td>{team.lost}</td>
                <td>{team.gf}</td>
                <td>{team.ga}</td>
                <td>
                  {goalDifference > 0 ? `+${goalDifference}` : goalDifference}
                </td>
                <td className="points">{points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [sortBy, setSortBy] = useState("points");

  const standings = useMemo(() => {
    if (sortBy === "goalDifference") {
      return [...teams].sort(
        (a, b) =>
          calculateGoalDifference(b) - calculateGoalDifference(a) ||
          calculatePoints(b) - calculatePoints(a) ||
          b.gf - a.gf
      );
    }

    if (sortBy === "goalsScored") {
      return [...teams].sort(
        (a, b) =>
          b.gf - a.gf || calculatePoints(b) - calculatePoints(a)
      );
    }

    return sortStandings(teams);
  }, [sortBy]);

  const losingStreak = calculateLosingStreak(recentResults);

  const manDan = teams.find((team) => team.name === MAN_DAN);
  const currentPosition =
    sortStandings(teams).findIndex((team) => team.name === MAN_DAN) + 1;
  const relegationGap = calculateRelegationGap(teams, MAN_DAN);

  return (
    <main className="dashboard">
      <header className="header">
        <div>
          <p className="eyebrow">FOOTBALL ANALYTICS</p>
          <h1>Football Dashboard</h1>
          <p className="header-description">
            League performance, team statistics and fan reactions.
          </p>
        </div>

        <div className="season-badge">2025 / 2026</div>
      </header>

      <section className="stats-grid">
        <StatCard
          title="Current Position"
          value={`${currentPosition}th`}
          subtitle={MAN_DAN}
        />

        <StatCard
          title="Total Points"
          value={calculatePoints(manDan)}
          subtitle="After 18 matches"
        />

        <StatCard
          title="Losing Streak"
          value={`${losingStreak} matches`}
          subtitle="Consecutive defeats"
        />

        <StatCard
          title="Relegation Gap"
          value={`${relegationGap} pts`}
          subtitle="To move above 17th place"
        />
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LEAGUE OVERVIEW</p>
            <h2>League Standings</h2>
          </div>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort league standings"
          >
            <option value="points">Sort by points</option>
            <option value="goalDifference">Sort by goal difference</option>
            <option value="goalsScored">Sort by goals scored</option>
          </select>
        </div>

        <StandingsTable standings={standings} />

        <div className="legend">
          <span className="legend-item">
            <span className="legend-color safe"></span>
            Safe position
          </span>

          <span className="legend-item">
            <span className="legend-color danger"></span>
            Relegation zone
          </span>
        </div>
      </section>

      <section className="bottom-grid">
        <div className="panel">
          <p className="eyebrow">TEAM PERFORMANCE</p>
          <h2>Man Dan FC – Recent Form</h2>

          <RecentForm results={recentResults} />

          <div className="streak-message">
            {losingStreak > 0
              ? `Current losing streak: ${losingStreak} consecutive matches.`
              : "Man Dan FC has ended its losing streak!"}
          </div>
        </div>

        <div className="panel">
          <p className="eyebrow">COMMUNITY</p>
          <h2>Fan Reactions</h2>

          <FanReactions reactions={fanReactions} />
        </div>
      </section>

      <footer>
        Football Dashboard · Built with React 19 and Vite
        <p>All football statistics are illustrative mock data.</p>
      </footer>
    </main>
  );
}
