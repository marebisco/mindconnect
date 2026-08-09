const mongoose = require("mongoose");

// Two-tier record visibility, based on guidance counselor and student respondent feedback:
// - "note"   (Session Notes)  -> visible to the student
// - "record" (Session Record) -> counselor-only, never returned to student-facing routes
const recordSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    counselor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    type: { type: String, enum: ["note", "record"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Record", recordSchema);
