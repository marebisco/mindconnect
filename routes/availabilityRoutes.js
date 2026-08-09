const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const Availability = require("../models/Availability");

// Counselor views their own availability. If none exists yet, a default
// document is created on the fly so the UI always has something to render.
router.get("/mine", requireAuth, requireRole("counselor"), async (req, res) => {
  let avail = await Availability.findOne({ counselor: req.user.id });
  if (!avail) avail = await Availability.create({ counselor: req.user.id });
  res.json(avail);
});

// Counselor saves their availability (upsert — creates on first save).
router.put("/mine", requireAuth, requireRole("counselor"), async (req, res) => {
  const { days, startTime, endTime } = req.body;
  const avail = await Availability.findOneAndUpdate(
    { counselor: req.user.id },
    { days, startTime, endTime },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json(avail);
});

module.exports = router;