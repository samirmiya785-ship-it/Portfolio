import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import dns from "node:dns";
dns.setServers(["8.8.8.8"], ["8.8.4.4"]);
const app = express();
const {
  PORT = 5000,
  CLIENT_ORIGIN = "http://localhost:5173",
  TRUST_PROXY_HOPS = "0",
  MONGODB_URI,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  MAIL_TO,
} = process.env;

const allowedOrigins = CLIENT_ORIGIN.split(",").map((origin) => origin.trim()).filter((origin) => origin && origin !== "*");
const trustedProxyHops = Number(TRUST_PROXY_HOPS);
if (!Number.isSafeInteger(trustedProxyHops) || trustedProxyHops < 0) {
  throw new Error("TRUST_PROXY_HOPS must be a non-negative integer.");
}

app.set("trust proxy", trustedProxyHops);
app.use(helmet());
app.use((req, res, next) => {
  const origin = req.get("Origin");
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: "Origin not allowed." });
  }
  next();
});
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "10kb" }));

let Message = null;
if (MONGODB_URI) {
  await mongoose
    .connect(MONGODB_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((e) => console.error("MongoDB error:", e.message));
  Message =
    mongoose.models.Message ||
    mongoose.model(
      "Message",
      new mongoose.Schema(
        {
          name: { type: String, required: true, maxlength: 80 },
          email: { type: String, required: true, maxlength: 120 },
          message: { type: String, required: true, maxlength: 2000 },
          ip: String,
        },
        { timestamps: true },
      ),
    );
}

const mailer =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT) || 465, secure: Number(SMTP_PORT || 465) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } })
    : null;

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false, message: { error: "Too many messages. Try again in 15 minutes." } });
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/contact", limiter, async (req, res) => {
  const { name = "", email = "", message = "", website = "" } = req.body || {};
  if (website) return res.json({ ok: true }); // honeypot: bots fill this
  const n = String(name).trim(),
    e = String(email).trim(),
    m = String(message).trim();
  if (!n || !m || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return res.status(400).json({ error: "Please fill in your name, a valid email and a message." });
  if (n.length > 80 || e.length > 120 || m.length > 2000) return res.status(400).json({ error: "One of the fields is too long." });
  try {
    if (Message) await Message.create({ name: n, email: e, message: m, ip: req.ip });
    if (mailer)
      await mailer.sendMail({
        from: SMTP_USER,
        to: MAIL_TO || SMTP_USER,
        replyTo: e,
        subject: `Portfolio message from ${n}`,
        text: `${n} <${e}>\n\n${m}`,
        html: `<p><b>${esc(n)}</b> &lt;${esc(e)}&gt;</p><p>${esc(m).replace(/\n/g, "<br>")}</p>`,
      });
    if (!Message && !mailer) console.log("Contact (no DB/SMTP configured):", { n, e, m });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not send your message right now." });
  }
});

app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.listen(PORT, () => console.log(`API listening on :${PORT}`));
