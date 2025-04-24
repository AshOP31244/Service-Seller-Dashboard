// server/models/Job.js
const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    budget: { type: Number, required: true },
    deadline: { type: Date, required: true },
    category: { type: String, required: true },
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    status: { type: String, enum: ['open', 'closed', 'in-progress', 'completed'], default: 'open' },
    applications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Application' }],
    assignedWorker: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Worker', 
        default: null 
    }, // New field to track the assigned worker
    completedAt: { 
        type: Date, 
        default: null 
    } // New field to track completion timestamp
}, { timestamps: true });

module.exports = mongoose.model("Job", JobSchema);