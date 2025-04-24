// server/routes/jobRoutes.js
const express = require("express");
const router = express.Router();
const {
    postJob,
    getAvailableJobs,
    getPublicJobs,
    getMyJobs,
    applyForJob,
    getApplications,
    updateApplicationStatus,
    getWorkerNotifications,
    markNotificationsAsRead,
    getAcceptedJobs, // Ensure this is imported
    completeJob,     // Ensure this is imported
    getCompletedJobs // New import for completed jobs
} = require("../controllers/jobController");

const {
    authenticateUser,
    authorizeRoles
} = require('../middleware/authMiddleware');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Review = require('../models/Review');
const jobController = require('../controllers/jobController');

// POST - Create new job (Customer only)
router.post(
    "/post-job", 
    authenticateUser, 
    authorizeRoles('customer'), 
    postJob
);

// GET - Available jobs for workers
router.get(
    "/available",
    authenticateUser, 
    authorizeRoles('worker'), 
    getAvailableJobs
);

// GET - All public jobs (No auth required)
router.get(
    "/public",
    getPublicJobs
);

// GET - User's posted jobs (Customer only)
router.get(
    "/my-jobs",
    authenticateUser, 
    authorizeRoles('customer'), 
    getMyJobs
);

// POST - Apply for job (Worker only)
router.post(
    "/apply/:jobId",
    authenticateUser, 
    authorizeRoles('worker'), 
    applyForJob
);

// GET - All applications for a customer
router.get(
    '/applications',
    authenticateUser, 
    authorizeRoles('customer'), 
    getApplications
);

// GET - Count of pending applications
router.get('/applications/count', authenticateUser, authorizeRoles('customer'), async (req, res) => {
    try {
        const jobs = await Job.find({ postedBy: req.user.id });
        const jobIds = jobs.map(job => job._id);

        const count = await Application.countDocuments({
            job: { $in: jobIds },
            status: 'pending'
        });

        res.json({ success: true, count });
    } catch (error) {
        console.error('Error fetching application count:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// PUT - Update application status
router.put(
    '/applications/:applicationId/status', 
    authenticateUser, 
    authorizeRoles('customer'), 
    updateApplicationStatus
);

// GET - Worker notifications
router.get(
    '/worker/notifications',
    authenticateUser,
    authorizeRoles('worker'),
    getWorkerNotifications
);

// PUT - Mark notifications as read
router.put(
    '/worker/notifications/mark-read',
    authenticateUser,
    authorizeRoles('worker'),
    markNotificationsAsRead
);

// GET - Worker's accepted jobs
router.get(
    '/worker/accepted-jobs',
    authenticateUser,
    authorizeRoles('worker'),
    getAcceptedJobs
);

// PUT - Complete a job (Worker only)
router.put(
    '/worker/jobs/:jobId/complete',
    authenticateUser,
    authorizeRoles('worker'),
    completeJob
);

// GET - Customer's completed jobs (New)
router.get(
    '/my-jobs/completed',
    authenticateUser,
    authorizeRoles('customer'),
    getCompletedJobs
);

// POST - Submit review for a job
router.post('/:jobId/review', authenticateUser, authorizeRoles('customer'), async (req, res) => {
    try {
        const jobId = req.params.jobId;
        const customerId = req.user.id;
        
        // Find the job first to ensure it exists and is completed
        const job = await Job.findById(jobId).populate('assignedWorker');
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }
        
        if (job.status !== 'completed') {
            return res.status(400).json({ 
                success: false, 
                message: 'Cannot review a job that is not completed' 
            });
        }
        
        // Check if the customer is the owner of this job
        if (job.postedBy.toString() !== customerId) {
            return res.status(403).json({ 
                success: false, 
                message: 'You can only review jobs you posted' 
            });
        }
        
        // Check if a review already exists
        const existingReview = await Review.findOne({ job: jobId });
        if (existingReview) {
            return res.status(400).json({ 
                success: false, 
                message: 'A review for this job already exists' 
            });
        }
        
        // Use the worker ID from the request body if provided, otherwise use the job's assignedWorker
        const workerId = req.body.worker || (job.assignedWorker ? job.assignedWorker._id : null);
        
        if (!workerId) {
            return res.status(400).json({
                success: false,
                message: 'Worker information is missing. Cannot submit review.'
            });
        }
        
        // Create the review
        const review = new Review({
            job: jobId,
            customer: customerId,
            worker: workerId,
            rating: req.body.rating,
            quality: req.body.quality,
            punctuality: req.body.punctuality,
            communication: req.body.communication
        });
        
        await review.save();
        
        // Update the job to mark it as reviewed (optional)
        job.reviewed = true;
        await job.save();
        
        res.status(201).json({ 
            success: true, 
            message: 'Review submitted successfully', 
            review 
        });

    } catch (error) {
        console.error('Error submitting review:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error while submitting review' 
        });
    }
});


// GET endpoint for fetching a specific review
router.get('/:jobId/review', authenticateUser, async (req, res) => {
    try {
        const review = await Review.findOne({ job: req.params.jobId });
        if (!review) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }
        res.json({ success: true, review });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET - Get job by ID
router.get(
    '/:jobId',
    authenticateUser,
    jobController.getJobById
);

module.exports = router;