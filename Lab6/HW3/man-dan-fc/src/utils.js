export function calculateLosingStreak(results) {
  let streak = 0;

  for (const result of results) {
    if (result === "L") {
      streak++;
    } else {
      streak = 0;
    }
  }

  return streak;
}

export function calculatePoints(team) {
  return team.wins * 3 + team.draws;
}

export function calculateStandings(teams) {
  return teams
    .map((team) => ({
      ...team,
      played: team.wins + team.draws + team.losses,
      points: calculatePoints(team),
      goalDifference: team.gf - team.ga
    }))
    .sort((a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }

      if (b.goalDifference !== a.goalDifference) {
        return b.goalDifference - a.goalDifference;
      }

      return b.gf - a.gf;
    });
}

export function calculateRelegationGap(standings, teamName) {
  const teamIndex = standings.findIndex(
    (team) => team.name === teamName
  );

  if (teamIndex === -1) {
    return null;
  }

  const team = standings[teamIndex];
  const lastSafeTeam = standings[standings.length - 4];

  return {
    position: teamIndex + 1,
    points: team.points,
    pointsToSafety: Math.max(0, lastSafeTeam.points - team.points),
    safePosition: standings.length - 3
  };
}
