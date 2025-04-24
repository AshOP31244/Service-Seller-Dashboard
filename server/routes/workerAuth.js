const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Worker = require("../models/Worker");
const router = express.Router();
const Notification = require('../models/Notification');
const Job = require("../models/Job"); // Add Job model import
const Application = require('../models/Application');
const { authenticateUser, authorizeRoles } = require('../middleware/authMiddleware');

// ✅ Worker Login Route
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find worker by email
        const worker = await Worker.findOne({ email });
        if (!worker) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, worker.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                id: worker._id,
                userType: "worker",
                email: worker.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        // Send response
        res.json({
            token,
            userType: "worker",
            worker: {
                id: worker._id,
                name: worker.name,
                email: worker.email,
                skills: worker.skills,
                experience: worker.experience,
                available: worker.available
            }
        });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: "Error during login" });
    }
});

// ✅ Get Available Workers Route
router.get("/available", async (req, res) => {
    try {
      console.log("GET /api/worker/available endpoint called");
      // Fetch all workers who are marked as available
      const workers = await Worker.find({ available: true })
        .select("-password -__v") // Exclude sensitive fields
        .sort({ experience: -1 }); // Sort by experience in descending order
        
      console.log(`Found ${workers.length} available workers`);
      
      res.json({
        success: true,
        workers
      });
    } catch (error) {
      console.error("Error fetching available workers:", error);
      res.status(500).json({
        success: false,
        message: "Server error"
      });
    }
});

// Toggle worker availability
router.patch("/toggle-availability", authenticateUser, async (req, res) => {
    try {
        const workerId = req.user.id;
        
        // Find worker and get current availability status
        const worker = await Worker.findById(workerId);
        if (!worker) {
            return res.status(404).json({ success: false, message: "Worker not found" });
        }
        
        // Toggle availability
        worker.available = !worker.available;
        await worker.save();
        
        res.json({
            success: true,
            available: worker.available,
            message: `You are now ${worker.available ? 'available' : 'not available'} for jobs`
        });
    } catch (error) {
        console.error("Error toggling availability:", error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// Get worker profile
router.get("/profile", authenticateUser, async (req, res) => {
    try {
        const worker = await Worker.findById(req.user.id).select('-password -__v');
        if (!worker) {
            return res.status(404).json({ success: false, message: "Worker not found" });
        }
        
        res.json(worker);
    } catch (error) {
        console.error("Error fetching worker profile:", error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// Worker Signup Route
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password, skills, experience, contact, location } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Please provide all required fields" });
        }

        // Check if worker already exists
        const existingWorker = await Worker.findOne({ email });
        if (existingWorker) {
            return res.status(400).json({ message: "Worker already exists" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new worker
        const worker = new Worker({
            name,
            email,
            password: hashedPassword,
            skills,
            experience,
            contact,
            location,
            available: true
        });

        await worker.save();

        res.status(201).json({ message: "Worker registered successfully" });
    } catch (error) {
        console.error("Signup Error:", error);
        res.status(500).json({ message: "Error during signup" });
    }
});

// Notification Routes
router.get('/notifications', 
    authenticateUser, 
    authorizeRoles('worker'), 
    async (req, res) => {
      try {
          const notifications = await Notification.find({ worker: req.user.id })
              .sort('-createdAt')
              .populate('relatedJob');
          res.json({
              success: true,
              notifications
          });
      } catch (error) {
          console.error("Error fetching notifications:", error);
          res.status(500).json({
              success: false,
              message: "Server error"
          });
      }
  });
  
  router.put('/notifications/mark-read', 
    authenticateUser, 
    authorizeRoles('worker'), 
    async (req, res) => {
      try {
          await Notification.updateMany(
              { worker: req.user.id, read: false },
              { $set: { read: true } }
          );
          res.json({
              success: true,
              message: 'Notifications marked as read'
          });
      } catch (error) {
          console.error("Error marking notifications as read:", error);
          res.status(500).json({
              success: false,
              message: "Server error"
          });
      }
  });
  
 // Updated route to include worker field in notification
router.put('/jobs/:jobId/complete', 
  authenticateUser, 
  authorizeRoles('worker'), 
  async (req, res) => {
    try {
      const { jobId } = req.params;
      const workerId = req.user.id;
      
      // Find the job
      const job = await Job.findById(jobId);
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: 'Job not found'
        });
      }
      
      // Update job status to completed
      job.status = 'completed';
      await job.save();
      
      // Create a notification for the customer - include worker field
      await Notification.create({
        message: `Worker has marked job "${job.title}" as completed`,
        customer: job.postedBy,
        worker: workerId, // Add this line to include worker ID
        relatedJob: job._id,
        type: 'job_completed'
      });
      
      res.status(200).json({
        success: true,
        message: 'Job marked as completed successfully'
      });
    } catch (error) {
      console.error('Error completing job:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to mark job as completed',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);
  
  module.exports = router;