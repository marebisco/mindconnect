require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const hpp = require("hpp");
const mongoSanitize = require("express-mongo-sanitize");
const connectDB = require("./config/db");
const { generalLimiter } = require("./middleware/rateLimiter");

const authRoutes = require("./routes/authRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const recordRoutes = require("./routes/recordRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const meetingLinkRoutes = require("./routes/meetingLinkRoutes");

const app = express();

// Render (and most hosts) sit behind a reverse proxy that adds X-Forwarded-For.
// Express needs to be told to trust that header, or express-rate-limit throws.
app.set("trust proxy", 1);

// --- Security middleware (applied globally, before any route) ---
app.use(helmet({
  contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], objectSrc: ["'none'"] } },
  crossOriginResourcePolicy: { policy: "same-site" },
}));                                        // security headers, incl. Content-Security-Policy
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
}));
app.use(express.json({ limit: "3mb" }));    // caps request body size — raised from 10kb to fit base64 PRC ID uploads, still bounded to mitigate payload-based DoS
app.use(mongoSanitize());                   // Control #2 (MongoDB version): strips $, . operators from input
app.use(hpp());                             // blocks HTTP Parameter Pollution (duplicate query keys)
app.use(generalLimiter);                    // baseline rate limit on the whole API

// --- Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/links", meetingLinkRoutes);

app.get("/", (req, res) => res.json({ status: "MindConnect API is running." }));

// Catch-all: never leak stack traces to the client
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong on our end." });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
});