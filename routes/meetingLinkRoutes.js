const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const MeetingLink = require("../models/MeetingLink");

const PLATFORMS = ["Google Meet", "Zoom", "Microsoft Teams"];

// Counselor views their saved links for all three platforms. Any platform
// without a saved document yet is returned with an empty url, so the UI
// always has all three rows to render.
router.get("/mine", requireAuth, requireRole("counselor"), async (req, res) => {
  const saved = await MeetingLink.find({ counselor: req.user.id });
  const byPlatform = Object.fromEntries(saved.map((l) => [l.platform, l.url]));
  const links = PLATFORMS.map((platform) => ({ platform, url: byPlatform[platform] || "" }));
  res.json(links);
});

// Counselor saves/updates the link for one platform (upsert).
router.put("/:platform", requireAuth, requireRole("counselor"), async (req, res) => {
  const { platform } = req.params;
  const { url } = req.body;
  if (!PLATFORMS.includes(platform)) {
    return res.status(400).json({ message: "Unknown platform." });
  }
  const link = await MeetingLink.findOneAndUpdate(
    { counselor: req.user.id, platform },
    { url },
    { new: true, upsert: true }
  );
  res.json(link);
});

module.exports = router;