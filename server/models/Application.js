const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    worker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Worker',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    coverLetter: {
        type: String,
        required: true
    },
    appliedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Drop the existing index if it exists
ApplicationSchema.index({ worker: 1, job: 1 }, { 
    name: "worker_job_unique",
    unique: true,
    partialFilterExpression: { 
        worker: { $type: "objectId" }, 
        job: { $type: "objectId" } 
    }
});;

const Application = mongoose.model('Application', ApplicationSchema);
module.exports = Application;