import express from "express";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Backend is running"
  });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(
    `Server running at http://127.0.0.1:${PORT}`
  );
});
