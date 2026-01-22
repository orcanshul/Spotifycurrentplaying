import express from "express";
import dotenv from "dotenv";
import authRoutes from "./auth.js";
import { getCurrentTrack } from "./spotify.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use("/", authRoutes);

app.get("/api/now-playing", async (req, res) => {
  const track = await getCurrentTrack();

  if (!track) {
    return res.json({ playing: false });
  }

  res.json(track);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Login at http://localhost:${PORT}/login`);
});
