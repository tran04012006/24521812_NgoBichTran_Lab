import {
  telemetry,
  serverLogs,
  handcam,
} from "../data";

function average(values: number[]): number {
  return (
    values.reduce((sum, value) => sum + value, 0) /
    values.length
  );
}

function standardDeviation(
  values: number[]
): number {
  const mean = average(values);

  const variance = average(
    values.map((value) => (value - mean) ** 2)
  );

  return Math.sqrt(variance);
}

// Calculate telemetry metrics.

export function calculateTelemetryMetrics() {
  const samples = telemetry.samples;

  const fpsValues = samples.map(
    (sample) => sample.fps
  );

  const recoilValues = samples.map(
    (sample) => sample.verticalRecoil
  );

  const desyncValues = samples.map(
    (sample) => sample.desyncMs
  );

  return {
    evidenceId: telemetry.evidenceId,
    sampleCount: samples.length,

    averageFps: average(fpsValues),
    minFps: Math.min(...fpsValues),
    maxFps: Math.max(...fpsValues),

    fpsStandardDeviation:
      standardDeviation(fpsValues),

    averageVerticalRecoil:
      average(recoilValues),

    maxVerticalRecoil:
      Math.max(...recoilValues),

    averageDesyncMs:
      average(desyncValues),

    maxDesyncMs:
      Math.max(...desyncValues),
  };
}

// Compare server and handcam events.

export function calculateTimelineComparison() {
  return serverLogs.events.map((serverEvent) => {
    const handcamEvent = handcam.events.find(
      (event) =>
        event.eventType === serverEvent.eventType
    );

    const differenceMs = handcamEvent
      ? Date.parse(handcamEvent.timestamp) -
        Date.parse(serverEvent.timestamp)
      : null;

    return {
      eventId: serverEvent.eventId,

      eventType: serverEvent.eventType,

      serverTimestamp: serverEvent.timestamp,

      handcamTimestamp:
        handcamEvent?.timestamp ?? null,

      frameNumber:
        handcamEvent?.frameNumber ?? null,

      differenceMs,
    };
  });
}
