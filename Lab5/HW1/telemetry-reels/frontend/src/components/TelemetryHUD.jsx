import { useState } from "react";

export default function TelemetryHUD({ telemetry, isMock }) {
  const [paused, setPaused] = useState(false);
  const fps = telemetry?.fps ?? "N/A";
  const recoil = telemetry?.verticalRecoilDeg == null ? "N/A" : `${telemetry.verticalRecoilDeg}°`;
  const syncOffset = telemetry?.syncOffsetMs == null ? "N/A" : `${telemetry.syncOffsetMs} ms`;
  const tickerText = `FPS: ${fps} · VERTICAL RECOIL: ${recoil} · SYNC OFFSET: ${syncOffset}`;
  const action = paused ? "Resume" : "Pause";

  return (
    <section className="telemetry-hud" aria-label="Recoil telemetry">
      <div className="telemetry-heading">
        <h3>RECOIL TELEMETRY</h3>
        {isMock && <span className="telemetry-mock">SIMULATED</span>}
      </div>

      <dl className="telemetry-metrics">
        <div className="telemetry-metric">
          <dt>FPS</dt>
          <dd>{fps}</dd>
        </div>
        <div className="telemetry-metric">
          <dt>VERTICAL RECOIL</dt>
          <dd>{recoil}</dd>
        </div>
        <div className="telemetry-metric">
          <dt>SYNC OFFSET</dt>
          <dd>{syncOffset}</dd>
        </div>
      </dl>

      <div className="telemetry-ticker-row">
        <div className="telemetry-ticker" aria-hidden="true">
          <div className={`telemetry-track${paused ? " paused" : ""}`}>
            <span>{tickerText}</span>
            <span>{tickerText}</span>
          </div>
        </div>
        <button
          type="button"
          className="telemetry-toggle"
          aria-label={`${action} telemetry animation`}
          onClick={() => setPaused((wasPaused) => !wasPaused)}
        >
          {action}
        </button>
      </div>
    </section>
  );
}
