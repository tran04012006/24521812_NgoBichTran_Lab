function FilterGroup({ label, options, value, onChange }) {
  return (
    <div className="filter-group" role="group" aria-label={`Filter by ${label.toLowerCase()}`}>
      <span className="filter-label">{label}</span>
      <div className="filter-buttons">
        {options.map((option) => (
          <button
            key={option === null ? "all" : `value:${option}`}
            type="button"
            className="filter-button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option ?? "All"}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ReelFilters({ players, stages, player, stage, onPlayerChange, onStageChange }) {
  return (
    <section className="reel-filters" aria-label="Reel filters">
      <FilterGroup label="Player" options={players} value={player} onChange={onPlayerChange} />
      <FilterGroup label="Tournament stage" options={stages} value={stage} onChange={onStageChange} />
    </section>
  );
}
