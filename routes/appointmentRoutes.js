const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const Appointment = require("../models/Appointment");
const Record = require("../models/Record");
const User = require("../models/User");

// Student browses the list of approved counselors before booking
router.get("/counselors", requireAuth, requireRole("student"), async (req, res) => {
  const counselors = await User.find({ role: "counselor", status: "approved" })
    .select("firstName lastName department");
  res.json(counselors);
});

// Student books an appointment
router.post("/", requireAuth, requireRole("student"), async (req, res) => {
  const { counselorId, date, timeSlot, platform, reason } = req.body;
  const appt = await Appointment.create({
    student: req.user.id,
    counselor: counselorId,
    date, timeSlot, platform, reason,
  });
  res.status(201).json(appt);
});

// Student views their own appointments
router.get("/mine", requireAuth, requireRole("student"), async (req, res) => {
  const appts = await Appointment.find({ student: req.user.id })
    .populate("counselor", "firstName lastName")
    .sort({ date: -1 });
  res.json(appts);
});

// Counselor views appointments assigned to them
router.get("/assigned", requireAuth, requireRole("counselor"), async (req, res) => {
  const appts = await Appointment.find({ counselor: req.user.id })
    .populate("student", "firstName lastName studentNumber")
    .sort({ date: -1 });
  res.json(appts);
});

// Counselor accepts/declines/completes an appointment
router.patch("/:id/status", requireAuth, requireRole("counselor"), async (req, res) => {
  const { status } = req.body; // "confirmed" | "cancelled" | "completed"
  const appt = await Appointment.findOneAndUpdate(
    { _id: req.params.id, counselor: req.user.id },
    { status },
    { new: true }
  );
  if (!appt) return res.status(404).json({ message: "Appointment not found." });
  res.json(appt);
});

// Dashboard stats — computed from real Appointment/Record documents rather than
// hardcoded example numbers. Behavior depends on the caller's role.
router.get("/stats", requireAuth, async (req, res) => {
  try {
    if (req.user.role === "student") {
      const studentId = req.user.id;
      const [total, confirmed, completed, healthRecords] = await Promise.all([
        Appointment.countDocuments({ student: studentId }),
        Appointment.countDocuments({ student: studentId, status: "confirmed" }),
        Appointment.countDocuments({ student: studentId, status: "completed" }),
        Record.countDocuments({ student: studentId, type: "note" }), // only student-visible notes count here
      ]);
      return res.json({ totalSessions: total, confirmed, completed, healthRecords });
    }

    if (req.user.role === "counselor") {
      const counselorId = req.user.id;
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const [todaysSessions, pending, total, completed] = await Promise.all([
        Appointment.countDocuments({ counselor: counselorId, date: { $gte: startOfDay, $lte: endOfDay }, status: { $ne: "cancelled" } }),
        Appointment.countDocuments({ counselor: counselorId, status: "pending" }),
        Appointment.countDocuments({ counselor: counselorId }),
        Appointment.countDocuments({ counselor: counselorId, status: "completed" }),
      ]);
      return res.json({ todaysSessions, pending, total, completed });
    }

    res.json({}); // admin has no dashboard stats card currently
  } catch (err) {
    res.status(500).json({ message: "Could not load dashboard stats.", error: err.message });
  }
});

module.exports = router;