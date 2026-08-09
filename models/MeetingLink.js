const mongoose = require("mongoose");

// One document per counselor per platform — their default/saved meeting link.
// Distinct from the per-appointment MeetingLinks concept discussed in Chapter 3;
// this is the counselor's default link that gets shown/used during scheduling.
const meetingLinkSchema = new mongoose.Schema(
  {
    counselor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    platform: { type: String, enum: ["Google Meet", "Zoom", "Microsoft Teams"], required: true },
    url: { type: String, default: "" },
  },
  { timestamps: true }
);

// A counselor should have at most one saved link per platform.
meetingLinkSchema.index({ counselor: 1, platform: 1 }, { unique: true });

module.exports = mongoose.model("MeetingLink", meetingLinkSchema);