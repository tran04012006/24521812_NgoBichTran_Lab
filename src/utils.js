// Number of league places that are safe from relegation (20 clubs, 3 relegated).
export const SAFE_POSITIONS = 17;

export function calculatePoints(team) {
  return team.won * 3 + team.drawn;
}

export function calculateGoalDifference(team) {
  return team.gf - team.ga;
}

// Default order: points, then goal difference, then goals scored.
export function sortStandings(teams) {
  return [...teams].sort(
    (a, b) =>
      calculatePoints(b) - calculatePoints(a) ||
      calculateGoalDifference(b) - calculateGoalDifference(a) ||
      b.gf - a.gf
  );
}

// Counts consecutive "L" results at the end of the list (most recent).
export function calculateLosingStreak(results) {
  let streak = 0;

  for (let i = results.length - 1; i >= 0; i--) {
    if (results[i] !== "L") {
      break;
    }
    streak++;
  }

  return streak;
}

// Points the team needs to overtake the last safe club (17th place).
// Returns 0 when the team is already in a safe position, and null when
// the team is not found.
export function calculateRelegationGap(standings, teamName) {
  const sortedTeams = sortStandings(standings);

  const teamIndex = sortedTeams.findIndex(
    (team) => team.name === teamName
  );

  if (teamIndex === -1) {
    return null;
  }

  if (teamIndex < SAFE_POSITIONS) {
    return 0;
  }

  const team = sortedTeams[teamIndex];
  const lastSafeTeam = sortedTeams[SAFE_POSITIONS - 1];

  return Math.max(
    0,
    calculatePoints(lastSafeTeam) - calculatePoints(team) + 1
  );
}
