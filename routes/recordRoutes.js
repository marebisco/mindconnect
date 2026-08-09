const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const Record = require("../models/Record");

// Student: view only their own Session Notes (type: "note") — Session Records are never returned here
router.get("/my-notes", requireAuth, requireRole("student"), async (req, res) => {
  const notes = await Record.find({ student: req.user.id, type: "note" }).sort({ createdAt: -1 });
  res.json(notes);
});

// Counselor: view BOTH Session Notes and Session Records for a given student they manage
router.get("/student/:studentId", requireAuth, requireRole("counselor"), async (req, res) => {
  const records = await Record.find({
    student: req.params.studentId,
    counselor: req.user.id,
  }).sort({ createdAt: -1 });
  res.json(records); // includes both "note" and "record" types — counselor-only route
});

// Counselor: create a Session Note (student-visible) or Session Record (counselor-only)
router.post("/", requireAuth, requireRole("counselor"), async (req, res) => {
  const { studentId, appointmentId, type, content } = req.body;
  if (!["note", "record"].includes(type)) {
    return res.status(400).json({ message: "type must be 'note' or 'record'." });
  }
  const record = await Record.create({
    student: studentId,
    counselor: req.user.id,
    appointment: appointmentId,
    type,
    content,
  });
  res.status(201).json(record);
});

module.exports = router;
