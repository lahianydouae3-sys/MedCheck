const express = require("express");
const Database = require("better-sqlite3");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
app.set("trust proxy", 1);
const db = new Database("messages.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

// Max 5 messages kol 15 d9ayeq l kol IP (bach ma ykounch spam)
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5 });

app.post("/api/contact", limiter, (req, res) => {
  const { name, email, message, website } = req.body || {};

  // Honeypot: ila l champ mkhbbi t3mer, hada bot
  if (website) return res.json({ ok: true });

  const valid =
    typeof name === "string" && name.trim().length > 0 && name.length <= 100 &&
    typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200 &&
    typeof message === "string" && message.trim().length > 0 && message.length <= 2000;

  if (!valid) return res.status(400).json({ ok: false, error: "Invalid data" });

  db.prepare("INSERT INTO messages (name, email, message) VALUES (?, ?, ?)")
    .run(name.trim(), email.trim(), message.trim());

  res.json({ ok: true });
});

// Bach tchouf les messages (khassek tbeddel l password!)
app.get("/admin/messages", (req, res) => {
  const auth = req.headers.authorization || "";
  const expected = "Basic " + Buffer.from("admin:" + (process.env.ADMIN_PASSWORD || "")).toString("base64");

  if (!process.env.ADMIN_PASSWORD || auth !== expected) {
    res.set("WWW-Authenticate", 'Basic realm="Admin"');
    return res.status(401).send("Unauthorized");
  }
  res.json(db.prepare("SELECT * FROM messages ORDER BY id DESC").all());
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MedCheck running on http://localhost:${PORT}`));