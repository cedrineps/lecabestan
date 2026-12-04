import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

// In-memory store for reservation form submissions (replaces Netlify Forms)
const reservations = [];

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Block direct HTTP access to server/project metadata files
app.use((req, res, next) => {
  const blocked = new Set([
    "/server.js",
    "/package.json",
    "/package-lock.json",
    "/metadata.json",
    "/netlify.toml",
    "/_headers"
  ]);
  if (blocked.has(req.path)) {
    return res.status(404).end();
  }
  next();
});

app.use(
  express.static(__dirname, {
    dotfiles: "ignore",
    extensions: ["html"]
  })
);

app.post("/", (req, res) => {
  const { nom, email, telephone, date, heure, personnes, message } = req.body || {};
  if (!nom || !email || !date || !heure) {
    return res.status(400).json({ error: "Champs requis manquants" });
  }
  reservations.push({
    nom: String(nom),
    email: String(email),
    telephone: String(telephone || ""),
    date: String(date),
    heure: String(heure),
    personnes: Number(personnes) || 2,
    message: String(message || ""),
    createdAt: new Date().toISOString()
  });
  return res.status(200).json({ ok: true });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Le Cabestan server listening on http://${HOST}:${PORT}`);
});
