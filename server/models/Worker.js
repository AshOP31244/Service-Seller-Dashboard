const mongoose = require("mongoose");

const WorkerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    skills: { type: String, required: true },
    experience: { type: Number, required: true },
    contact: { type: String, required: true },
    location: { type: String, required: true },
    userType: { type: String, default: "worker" },
    available: { type: Boolean, default: true },
    appliedJobs: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
    }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Modified virtual to handle unpopulated appliedJobs
WorkerSchema.virtual("applicationStats").get(function() {
  if (!this.appliedJobs || !Array.isArray(this.appliedJobs)) {
    return {
      total: 0,
      accepted: 0,
      pending: 0
    };
  }

  let total = this.appliedJobs.length;
  let accepted = 0;
  let pending = 0;

  // Only try to count statuses if the applications are populated
  if (this.appliedJobs[0] && typeof this.appliedJobs[0] === 'object') {
    accepted = this.appliedJobs.filter(app => app.status === 'accepted').length;
    pending = this.appliedJobs.filter(app => app.status === 'pending').length;
  }

  return {
    total,
    accepted,
    pending
  };
});

const Worker = mongoose.models.Worker || mongoose.model("Worker", WorkerSchema);
module.exports = Worker;