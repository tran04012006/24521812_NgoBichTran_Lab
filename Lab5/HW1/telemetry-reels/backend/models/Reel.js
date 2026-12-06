import mongoose from "mongoose";

const telemetrySchema = new mongoose.Schema({
  fps: { type: Number, required: true },
  verticalRecoilDeg: { type: Number, required: true },
  syncOffsetMs: { type: Number, required: true }
}, { _id: false });

const reelSchema = new mongoose.Schema({
  title: { type: String, required: true },
  playerTag: { type: String, required: true },
  tournament: { type: String, required: true },
  stage: { type: String, required: true },
  videoUrl: { type: String, required: true },
  sourceUrl: { type: String, required: true },
  description: { type: String, required: true },
  isMock: { type: Boolean, default: false },
  telemetry: { type: telemetrySchema, required: true },
  endorseCount: { type: Number, default: 0, min: 0 }
});

export default mongoose.model("Reel", reelSchema);
