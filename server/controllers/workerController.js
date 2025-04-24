// In server/controllers/workerController.js
const Worker = require('../models/Worker');

exports.getAvailableWorkers = async (req, res) => {
  try {
    const workers = await Worker.find({ available: true })
      .select('-password -__v')
      .sort({ experience: -1 });

    res.json({
      success: true,
      workers
    });
  } catch (error) {
    console.error('Error fetching workers:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};


// Get worker's profile with their applications
exports.getWorkerApplications = async (req, res) => {
    try {
      const workerId = req.user.id; // From auth middleware
      
      const workerWithApplications = await Worker.findById(workerId)
        .populate({
          path: 'appliedJobs',
          populate: {
            path: 'job', // Populate the job details
            model: 'Job'
          }
        });
  
      res.status(200).json(workerWithApplications);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching applications', error: error.message });
    }
  };

  // Add this to your workerController.js file

// GET: Fetch worker notifications with application data
exports.getWorkerNotifications = async (req, res) => {
  try {
    const workerId = req.user.id;

    // Fetch notifications with populated job data
    const notifications = await Notification.find({ worker: workerId })
      .sort('-createdAt')
      .populate({
        path: 'relatedJob',
        select: 'title description budget deadline status'
      });

    // Fetch application status for this worker
    const applications = await Application.find({ worker: workerId })
      .populate({
        path: 'job',
        select: 'title budget deadline status'
      });

    // Map applications to their corresponding jobs
    const applicationsByJob = applications.reduce((acc, app) => {
      if (app.job) {
        acc[app.job._id] = app;
      }
      return acc;
    }, {});

    // Format notification response
    const formattedNotifications = notifications.map(notification => {
      const response = {
        _id: notification._id,
        message: notification.message,
        read: notification.read,
        createdAt: notification.createdAt
      };

      // If notification is related to a job, add job details
      if (notification.relatedJob) {
        const jobId = notification.relatedJob._id.toString();
        
        response.job = {
          _id: jobId,
          title: notification.relatedJob.title,
          budget: notification.relatedJob.budget,
          deadline: notification.relatedJob.deadline,
          status: notification.relatedJob.status
        };

        // If we have an application for this job, add application status
        if (applicationsByJob[jobId]) {
          response.application = {
            _id: applicationsByJob[jobId]._id,
            status: applicationsByJob[jobId].status,
            appliedAt: applicationsByJob[jobId].appliedAt
          };
        }
      }

      return response;
    });

    res.status(200).json(formattedNotifications);
  } catch (error) {
    console.error('Error fetching worker notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};