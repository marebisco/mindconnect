const mongoose = require("mongoose");

// One document per counselor — their weekly availability window.
// Kept simple (days + start/end time) to match what the UI actually collects;
// per-slot granularity can be added later if the booking flow needs it.
const availabilitySchema = new mongoose.Schema(
  {
    counselor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    days: { type: [String], default: ["Mon", "Tue", "Wed", "Thu", "Fri"] }, // subset of Mon..Fri
    startTime: { type: String, default: "09:00" }, // "HH:mm", 24-hour
    endTime: { type: String, default: "17:00" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Availability", availabilitySchema);