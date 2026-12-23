import {
  manDanResults,
  teams,
  fanReactions
} from "./data";
import {
  calculateLosingStreak,
  calculateStandings,
  calculateRelegationGap
} from "./utils";

function StatCard({ title, value, description, danger }) {
  return (
    <div className={`stat-card ${danger ? "danger" : ""}`}>
      <p className="stat-title">{title}</p>
      <h2>{value}</h2>
      <p className="stat-description">{description}</p>
    </div>
  );
}

function MatchHistory({ results }) {
  return (
    <div className="match-history">
      {results.map((result, index) => (
        <span
          key={index}
          className={`result result-${result.toLowerCase()}`}
          title={
            result === "W"
              ? "Win"
              : result === "D"
              ? "Draw"
              : "Loss"
          }
        >
          {result}
        </span>
      ))}
    </div>
  );
}

function StandingsTable({ standings }) {
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Club</th>
            <th>MP</th>
            <th>W</th>
            <th>D</th>
            <th>L</th>
            <th>GD</th>
            <th>Pts</th>
          </tr>
        </thead>

        <tbody>
          {standings.map((team, index) => {
            const isManDan = team.name === "Man Dan FC";
            const isRelegationZone = index >= standings.length - 3;

            return (
              <tr
                key={team.name}
                className={[
                  isManDan ? "man-dan-row" : "",
                  isRelegationZone ? "relegation-row" : ""
                ].join(" ")}
              >
                <td>{index + 1}</td>
                <td className="club-name">{team.name}</td>
                <td>{team.played}</td>
                <td>{team.wins}</td>
                <td>{team.draws}</td>
                <td>{team.losses}</td>
                <td>{team.goalDifference}</td>
                <td className="points">{team.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function App() {
  const losingStreak = calculateLosingStreak(manDanResults);
  const standings = calculateStandings(teams);
  const relegation = calculateRelegationGap(
    standings,
    "Man Dan FC"
  );

  const latestResult = manDanResults[manDanResults.length - 1];
  const reaction = fanReactions[latestResult];

  return (
    <main className="dashboard">
      <header className="header">
        <div>
          <p className="eyebrow">FOOTBALL ANALYTICS</p>
          <h1>MAN DAN FC</h1>
          <p className="subtitle">
            The Crisis & Relegation Tracker
          </p>
        </div>

        <div className="status">
          <span className="status-dot"></span>
          LIVE TRACKER
        </div>
      </header>

      <section className="stats-grid">
        <StatCard
          title="Current Losing Streak"
          value={`${losingStreak} Matches`}
          description="Consecutive losses"
          danger={losingStreak >= 3}
        />

        <StatCard
          title="League Position"
          value={`#${relegation.position}`}
          description="Out of 20 teams"
          danger
        />

        <StatCard
          title="Points to Safety"
          value={`${relegation.pointsToSafety} Pts`}
          description={`Points needed to reach ${relegation.safePosition}th place`}
          danger
        />

        <StatCard
          title="Total Points"
          value={relegation.points}
          description="Current league points"
        />
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MATCH PERFORMANCE</p>
            <h2>Recent Results</h2>
          </div>
        </div>

        <MatchHistory results={manDanResults} />

        <p className="history-description">
          W = Win &nbsp; D = Draw &nbsp; L = Loss
        </p>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LEAGUE OVERVIEW</p>
            <h2>Premier League Standings</h2>
          </div>
          <span className="table-label">20 CLUBS</span>
        </div>

        <StandingsTable standings={standings} />

        <div className="table-legend">
          <span>
            <i className="legend-safe"></i>
            Safe zone
          </span>
          <span>
            <i className="legend-relegation"></i>
            Relegation zone
          </span>
          <span>
            <i className="legend-highlight"></i>
            Man Dan FC
          </span>
        </div>
      </section>

      <section className="panel reaction-panel">
        <div>
          <p className="eyebrow">FAN REACTIONS</p>
          <h2>{reaction.title}</h2>
          <p>{reaction.message}</p>
        </div>

        <div className={`reaction-icon ${reaction.mood}`}>
          {reaction.mood === "positive"
            ? "😊"
            : reaction.mood === "neutral"
            ? "😐"
            : "😡"}
        </div>
      </section>

      <footer>
        <p>MAN DAN FC CRISIS TRACKER</p>
        <p>Football analytics dashboard</p>
      </footer>
    </main>
  );
}

export default App;
