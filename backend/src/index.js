import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { transcribeHandler } from "./routes/transcribe.js";
import { formatHandler } from "./routes/format.js";

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.post("/transcribe", upload.single("audio"), transcribeHandler);
app.post("/format", formatHandler);

const PORT = process.env.PORT ?? 8080;
app.listen(PORT, () => console.log(`MYSPEETCH backend on :${PORT}`));
