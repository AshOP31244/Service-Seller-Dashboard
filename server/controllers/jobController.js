// server/controllers/jobController.js
const Job = require('../models/Job');
const Application = require('../models/Application');
const Worker = require('../models/Worker');
const Notification = require('../models/Notification');
const Review = require('../models/Review'); // Added Review model
const mongoose = require('mongoose');

// POST: Create new job (Customer)
exports.postJob = async (req, res) => {
    try {
        const { title, description, location, budget, deadline, category, visibility } = req.body;

        // Validation
        if (!title || !description || !location || !budget || !deadline || !category) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }

        const newJob = new Job({
            title,
            description,
            location,
            budget: Number(budget),
            deadline: new Date(deadline),
            category,
            visibility: visibility || 'public',
            postedBy: req.user.id,
            applications: []
        });

        await newJob.save();

        res.status(201).json({
            success: true,
            message: 'Job posted successfully',
            job: {
                _id: newJob._id,
                title: newJob.title,
                budget: newJob.budget,
                deadline: newJob.deadline,
                category: newJob.category
            }
        });
    } catch (error) {
        console.error('[Job Controller] Post Job Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create job',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// GET: Available jobs for workers
exports.getAvailableJobs = async (req, res) => {
    try {
        const currentDate = new Date();
        
        const jobs = await Job.find({ 
            visibility: 'public',
            deadline: { $gt: currentDate },
            status: { $ne: 'closed' }
        })
        .populate('postedBy', 'name email -_id')
        .select('-applications -__v')
        .sort({ createdAt: -1 });

        const formattedJobs = jobs.map(job => ({
            _id: job._id,
            title: job.title,
            description: job.description,
            location: job.location,
            budget: job.budget,
            deadline: job.deadline,
            category: job.category,
            postedBy: job.postedBy
        }));

        res.status(200).json({
            success: true,
            count: jobs.length,
            jobs: formattedJobs
        });
    } catch (error) {
        console.error('[Job Controller] Available Jobs Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch available jobs',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// GET: Public jobs (No auth)
exports.getPublicJobs = async (req, res) => {
    try {
        const currentDate = new Date();
        
        const jobs = await Job.find({ 
            visibility: 'public',
            deadline: { $gt: currentDate },
            status: { $ne: 'closed' }
        })
        .populate('postedBy', 'name email -_id')
        .select('-applications -__v')
        .sort({ createdAt: -1 });

        const formattedJobs = jobs.map(job => ({
            _id: job._id,
            title: job.title,
            description: job.description,
            location: job.location,
            budget: job.budget,
            deadline: job.deadline,
            category: job.category,
            postedBy: job.postedBy
        }));

        res.status(200).json({
            success: true,
            count: jobs.length,
            jobs: formattedJobs
        });
    } catch (error) {
        console.error('[Job Controller] Public Jobs Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch public jobs',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// GET: User's jobs (Customer)
exports.getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ postedBy: req.user.id })
            .populate({
                path: 'applications',
                select: 'worker status appliedAt coverLetter',
                populate: {
                    path: 'worker',
                    select: 'name email contact'
                }
            })
            .select('-__v')
            .sort({ createdAt: -1 });

        const formattedJobs = jobs.map(job => ({
            _id: job._id,
            title: job.title,
            description: job.description,
            location: job.location,
            budget: job.budget,
            deadline: job.deadline,
            category: job.category,
            status: job.status,
            createdAt: job.createdAt,
            applications: job.applications.map(app => ({
                _id: app._id,
                worker: app.worker ? {
                    name: app.worker.name,
                    email: app.worker.email,
                    contact: app.worker.contact
                } : { name: 'Unknown', email: 'Unknown', contact: 'Unknown' },
                status: app.status,
                appliedAt: app.appliedAt,
                coverLetter: app.coverLetter
            }))
        }));

        res.status(200).json({
            success: true,
            count: jobs.length,
            jobs: formattedJobs
        });
    } catch (error) {
        console.error('[Job Controller] My Jobs Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch your jobs',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// NEW FUNCTION: Get all applications (for Customer)
exports.getApplications = async (req, res) => {
    try {
        const jobs = await Job.find({ postedBy: req.user.id });
        
        const applications = await Application.find({ 
            job: { $in: jobs.map(job => job._id) }
        })
        .populate({
            path: 'job',
            select: 'title description'
        })
        .populate({
            path: 'worker',
            select: 'name email contact',
            model: 'Worker'
        })
        .sort({ appliedAt: -1 });

        const formattedApplications = applications.map(app => ({
            _id: app._id,
            job: {
                _id: app.job._id,
                title: app.job.title
            },
            worker: app.worker ? {
                name: app.worker.name,
                email: app.worker.email,
                contact: app.worker.contact
            } : null,
            status: app.status,
            appliedAt: app.appliedAt,
            coverLetter: app.coverLetter
        }));

        res.status(200).json({
            success: true,
            applications: formattedApplications
        });
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch applications',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// POST: Apply for job (Worker)
exports.applyForJob = async (req, res) => {
    try {
        const jobId = req.params.jobId;
        const { coverLetter } = req.body;
        const workerId = req.user.id;
        
        console.log('Application attempt with values:', { 
            jobId,
            workerId,
            coverLetterProvided: !!coverLetter
        });
        
        if (!mongoose.Types.ObjectId.isValid(jobId) || !mongoose.Types.ObjectId.isValid(workerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ID format detected"
            });
        }
        
        const [job, worker, existingApplication] = await Promise.all([
            Job.findOne({
                _id: jobId,
                status: { $ne: 'closed' },
                deadline: { $gt: new Date() }
            }),
            Worker.findById(workerId),
            Application.findOne({
                job: jobId,
                worker: workerId
            })
        ]);
        
        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or no longer accepting applications"
            });
        }
        
        if (!worker) {
            return res.status(404).json({
                success: false,
                message: "Worker profile not found"
            });
        }
        
        if (existingApplication) {
            return res.status(400).json({
                success: false,
                message: "You have already applied to this job"
            });
        }
        
        const application = new Application({
            job: jobId,
            worker: workerId,
            coverLetter,
            status: 'pending',
            appliedAt: new Date()
        });
        
        console.log('About to save application:', {
            job: application.job,
            worker: application.worker
        });

        if (!application.job || !application.worker) {
            return res.status(400).json({
                success: false,
                message: "Missing job or worker ID"
            });
        }
        
        await application.save();
        console.log('Application saved successfully:', application._id);
        
        try {
            await Promise.all([
                Worker.findByIdAndUpdate(
                    workerId,
                    { $addToSet: { appliedJobs: application._id } },
                    { new: true }
                ),
                Job.findByIdAndUpdate(
                    jobId,
                    { 
                        $addToSet: { applications: application._id },
                        $inc: { applicationCount: 1 }
                    },
                    { new: true }
                )
            ]);
        } catch (updateError) {
            console.error('Error updating references:', updateError);
            await Application.findByIdAndDelete(application._id);
            throw new Error('Failed to update application references');
        }
        
        return res.status(201).json({
            success: true,
            message: "Successfully applied for job",
            application: {
                _id: application._id,
                job: application.job,
                worker: application.worker,
                status: application.status,
                appliedAt: application.appliedAt
            }
        });
        
    } catch (error) {
        console.error('Application error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to apply for job',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

// Update application status
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;
        const customerId = req.user.id;

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be either "accepted" or "rejected"'
            });
        }

        const application = await Application.findById(applicationId)
            .populate('job')
            .populate('worker', 'name');

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        const job = await Job.findById(application.job._id);
        if (!job || job.postedBy.toString() !== customerId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this application'
            });
        }

        application.status = status;
        await application.save();

        if (status === 'accepted') {
            job.assignedWorker = application.worker._id;
            job.status = 'in-progress';
            await job.save();

            await Worker.findByIdAndUpdate(
                application.worker._id,
                { $addToSet: { acceptedJobs: job._id } },
                { new: true }
            );
        }

        const notification = new Notification({
            worker: application.worker._id,
            message: `Your application for "${job.title}" has been ${status}.`,
            relatedJob: job._id,
            read: false
        });
        await notification.save();

        console.log(`Notification created for worker ${application.worker._id}:`, notification);

        res.status(200).json({
            success: true,
            message: `Application ${status} successfully`,
            application: {
                _id: application._id,
                status: application.status,
                worker: application.worker._id,
                job: application.job._id
            }
        });
    } catch (error) {
        console.error('Error updating application status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update application status',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// GET: Accepted jobs for worker
exports.getAcceptedJobs = async (req, res) => {
    try {
        const workerId = req.user.id;

        const jobs = await Job.find({ 
            assignedWorker: workerId,
            status: { $ne: 'completed' }
        })
        .populate('postedBy', 'name')
        .sort('-createdAt');

        const formattedJobs = jobs.map(job => ({
            _id: job._id,
            title: job.title,
            description: job.description,
            location: job.location,
            budget: job.budget,
            deadline: job.deadline,
            status: job.status,
            clientName: job.postedBy?.name || 'Unknown',
            acceptedAt: job.updatedAt
        }));

        res.status(200).json({
            success: true,
            count: jobs.length,
            jobs: formattedJobs
        });
    } catch (error) {
        console.error('Error fetching accepted jobs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch accepted jobs',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Mark job as completed
exports.completeJob = async (req, res) => {
    try {
      const { jobId } = req.params;
      const workerId = req.user.id; // Worker ID from token
      
      const job = await Job.findById(jobId);
      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }
      
      if (job.status === 'completed') {
        return res.status(400).json({ success: false, message: 'Job already marked as completed' });
      }
      
      // Make sure the worker is actually assigned to this job
      if (!job.assignedWorker || job.assignedWorker.toString() !== workerId) {
        return res.status(403).json({ 
          success: false, 
          message: 'You are not authorized to complete this job' 
        });
      }
      
      // Update job status
      job.status = 'completed';
      job.completedAt = new Date();
      await job.save();
      
      // Create notification for customer (keeping your existing notification logic)
      const notification = new Notification({
        customer: job.postedBy,
        message: `The job "${job.title}" has been completed by the worker.`,
        relatedJob: job._id,
        read: false
      });
      await notification.save();
  
      res.json({ 
        success: true, 
        message: 'Job marked as completed successfully',
        jobId: job._id,
        workerId: workerId,
        completedAt: job.completedAt
      });
    } catch (error) {
      console.error('Error marking job as complete:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  };

// GET: Notifications for worker
exports.getWorkerNotifications = async (req, res) => {
    try {
        const workerId = req.user.id;

        const notifications = await Notification.find({ worker: workerId })
            .sort('-createdAt')
            .populate('relatedJob', 'title');

        res.status(200).json({
            success: true,
            notifications: notifications.map(notification => ({
                _id: notification._id,
                message: notification.message,
                read: notification.read,
                createdAt: notification.createdAt,
                job: notification.relatedJob ? {
                    title: notification.relatedJob.title
                } : null
            }))
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notifications',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Mark notifications as read
exports.markNotificationsAsRead = async (req, res) => {
    try {
        const workerId = req.user.id;

        await Notification.updateMany(
            { worker: workerId, read: false },
            { $set: { read: true } }
        );

        res.status(200).json({
            success: true,
            message: 'Notifications marked as read'
        });
    } catch (error) {
        console.error('Error marking notifications as read:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark notifications as read',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get completed jobs for customer
exports.getCompletedJobs = async (req, res) => {
    try {
      const customerId = req.user.id;
      
      // Find all completed jobs posted by this customer
      const jobs = await Job.find({
        postedBy: customerId,
        status: 'completed'
      }).populate('assignedWorker');
      
      // Format the jobs for the frontend
      const formattedJobs = jobs.map(job => {
        // Check if assignedWorker exists and has valid data
        const workerId = job.assignedWorker ? job.assignedWorker._id : null;
        const workerName = job.assignedWorker && job.assignedWorker.name 
          ? job.assignedWorker.name 
          : "Unknown Worker";
        
        return {
          jobId: job._id,
          title: job.title,
          description: job.description,
          completedAt: job.completedAt || new Date(), // Provide a fallback date if null
          workerId: workerId, // This should now be properly populated
          workerName: workerName,
          // Include other relevant job fields that the frontend might need
          category: job.category,
          location: job.location,
          status: job.status
        };
      });
      
      // Log any jobs with missing worker IDs for debugging
      const jobsWithoutWorkers = formattedJobs.filter(job => !job.workerId);
      if (jobsWithoutWorkers.length > 0) {
        console.warn(`Found ${jobsWithoutWorkers.length} completed jobs without assigned workers:`, 
          jobsWithoutWorkers.map(j => j.jobId));
      }
      
      res.json({ success: true, jobs: formattedJobs });
    } catch (error) {
      console.error('Error fetching completed jobs:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  };
  


// server/controllers/jobController.js
exports.submitReview = async (req, res) => {
    try {
      const { jobId } = req.params;
      const { rating, quality, punctuality, communication } = req.body;
      const userId = req.user.id;
  
      console.log("Review submission attempt:", { jobId, userId, rating });
  
      // Find the job
      const job = await Job.findOne({ 
        _id: jobId,
        postedBy: userId,
        status: 'completed' 
      }).populate('assignedWorker', 'name');
  
      if (!job) {
        console.log("Job not found or user not authorized:", { jobId, userId });
        return res.status(404).json({ 
          success: false, 
          message: 'Job not found, not completed, or you are not authorized to review it' 
        });
      }
  
      // Check if review already exists
      const existingReview = await Review.findOne({ job: jobId });
      if (existingReview) {
        return res.status(400).json({
          success: false,
          message: 'This job has already been reviewed'
        });
      }
  
      // Create new review
      const newReview = new Review({
        job: jobId,
        worker: job.assignedWorker,
        customer: userId,
        rating,
        quality,
        punctuality,
        communication,
        timestamp: new Date()
      });
  
      await newReview.save();
  
      // Update job to mark it as reviewed
      job.isReviewed = true;
      await job.save();
  
      console.log("Review submitted successfully:", newReview);
  
      res.status(201).json({
        success: true,
        message: 'Review submitted successfully',
        review: {
          jobId: newReview.job,
          workerName: job.assignedWorker?.name || 'Unknown',
          rating: newReview.rating,
          quality: newReview.quality,
          punctuality: newReview.punctuality,
          communication: newReview.communication
        }
      });
    } catch (error) {
      console.error('Error submitting review:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Server error submitting review',
        error: error.message 
      });
    }
  };

  // Get job by ID
exports.getJobById = async (req, res) => {
    try {
        const jobId = req.params.jobId;
        
        const job = await Job.findById(jobId)
            .populate('postedBy', 'name email')
            .populate('assignedWorker', 'name email contact');
        
        if (!job) {
            return res.status(404).json({
                success: false,
                message: 'Job not found'
            });
        }
        
        const formattedJob = {
            _id: job._id,
            title: job.title,
            description: job.description,
            location: job.location,
            budget: job.budget,
            deadline: job.deadline,
            category: job.category,
            status: job.status,
            createdAt: job.createdAt,
            completedAt: job.completedAt,
            postedBy: {
                name: job.postedBy?.name || 'Unknown',
                email: job.postedBy?.email
            },
            assignedWorker: job.assignedWorker ? {
                _id: job.assignedWorker._id,
                name: job.assignedWorker.name,
                email: job.assignedWorker.email,
                contact: job.assignedWorker.contact
            } : null
        };
        
        res.status(200).json({
            success: true,
            job: formattedJob
        });
    } catch (error) {
        console.error('Error fetching job by ID:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch job details',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};