import express from "express";
import connectDB from "./config/db.js";
import AppealSignature from "./models/AppealSignature.js";
import Reel from "./models/Reel.js";
import reelRoutes from "./routes/reelRoutes.js";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Telemetry Reels API is running"
  });
});

app.use("/api/v2/reels", reelRoutes);

const startServer = async () => {
  try {
    await connectDB();
    await Promise.all([Reel.init(), AppealSignature.init()]);

    app.listen(PORT, () => {
      console.log(
        `Server is running at http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Failed to start server:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
