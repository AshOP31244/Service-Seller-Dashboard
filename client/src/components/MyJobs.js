import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaPlus, FaEdit, FaTrash, FaStar } from "react-icons/fa";
import CompletedJobReview from "./CompletedJobReview";
import "../styles/MyJobs.css";

const MyJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewingJob, setReviewingJob] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await fetch("http://localhost:5000/api/jobs/my-jobs", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                });

                const data = await response.json();
                
                if (response.ok) {
                    // Check if data.jobs exists first
                    if (data.jobs) {
                        setJobs(data.jobs);
                    } else {
                        // Fallback to using data directly if it's an array
                        setJobs(Array.isArray(data) ? data : []);
                    }
                    console.log('Received jobs data:', data);
                } else {
                    throw new Error(data.message || 'Failed to fetch jobs');
                }
            } catch (error) {
                console.error("Error fetching jobs:", error);
                setJobs([]); // Set empty array on error
                alert("Failed to load jobs: " + error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, [navigate]);

    const handleEditJob = (jobId) => {
        navigate(`/edit-job/${jobId}`);
    };

    const handleDeleteJob = async (jobId) => {
        if (window.confirm("Are you sure you want to delete this job?")) {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`http://localhost:5000/api/jobs/${jobId}`, {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    setJobs(jobs.filter(job => job._id !== jobId));
                    alert("Job deleted successfully!");
                } else {
                    const data = await response.json();
                    throw new Error(data.message || "Failed to delete job");
                }
            } catch (error) {
                console.error("Error deleting job:", error);
                alert("Failed to delete job: " + error.message);
            }
        }
    };

    const handleCreateJob = () => {
        navigate("/create-job");
    };

    const handleReviewJob = (job) => {
        setReviewingJob(job);
    };

    const handleCloseReview = () => {
        setReviewingJob(null);
    };

    const handleSubmitReview = async (jobId, reviewData) => {
        try {
            const token = localStorage.getItem("token");
            
            // Get the current user's ID (customer ID)
            const userResponse = await fetch("http://localhost:5000/api/customers/me", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            
            const userData = await userResponse.json();
            
            if (!userResponse.ok) {
                throw new Error(userData.message || "Failed to get user data");
            }
            
            // Add customer ID to review data
            reviewData.customer = userData._id;
            
            const response = await fetch(`http://localhost:5000/api/jobs/${jobId}/review`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(reviewData)
            });

            const data = await response.json();
            
            if (response.ok) {
                alert("Review submitted successfully!");
                setReviewingJob(null);
                
                // Update the job status in the local state
                setJobs(jobs.map(job => 
                    job._id === jobId ? { ...job, reviewed: true } : job
                ));
            } else {
                throw new Error(data.message || "Failed to submit review");
            }
        } catch (error) {
            console.error("Error submitting review:", error);
            alert("Failed to submit review: " + error.message);
        }
    };

    return (
        <div className="my-jobs-container">
            <div className="page-header">
                <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="page-title"
                >
                    My Posted Jobs
                </motion.h1>
                <motion.button 
                    className="create-job-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCreateJob}
                >
                    <FaPlus /> Post New Job
                </motion.button>
            </div>
            
            {loading ? (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading your jobs...</p>
                </div>
            ) : jobs.length > 0 ? (
                <motion.div 
                    className="jobs-grid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ staggerChildren: 0.1 }}
                >
                    {jobs.map((job) => (
                        <React.Fragment key={job._id}>
                            <motion.div
                                className="job-card"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                whileHover={{ scale: 1.02, boxShadow: "0 8px 16px rgba(0,0,0,0.1)" }}
                            >
                                <div className="job-card-header">
                                    <h2 className="job-title">{job.title}</h2>
                                    <div className="job-actions">
                                        <button 
                                            className="edit-btn" 
                                            onClick={() => handleEditJob(job._id)}
                                            title="Edit Job"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button 
                                            className="delete-btn" 
                                            onClick={() => handleDeleteJob(job._id)}
                                            title="Delete Job"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="job-status">
                                    <span className={`status-badge ${job.status === 'Open' ? 'status-open' : 'status-closed'}`}>
                                        {job.status || 'Open'}
                                    </span>
                                </div>
                                
                                <p className="job-description">{job.description}</p>
                                
                                <div className="job-details">
                                    <div className="detail-row">
                                        <span className="detail-label">💰 Budget:</span>
                                        <span className="detail-value">${job.budget}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">📍 Location:</span>
                                        <span className="detail-value">{job.location}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">📅 Deadline:</span>
                                        <span className="detail-value">
                                            {new Date(job.deadline).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">🏷️ Category:</span>
                                        <span className="detail-value">{job.category}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">👁️ Visibility:</span>
                                        <span className="detail-value">{job.visibility}</span>
                                    </div>
                                </div>

                                {/* Show Review Button for completed jobs that haven't been reviewed yet */}
                                {job.status === 'Completed' && !job.reviewed && job.workerId && (
                                    <div className="job-actions-footer">
                                        <button 
                                            className="review-btn"
                                            onClick={() => handleReviewJob(job)}
                                        >
                                            <FaStar /> Leave a Review
                                        </button>
                                    </div>
                                )}

                                {/* Show "Reviewed" indicator for completed jobs that have been reviewed */}
                                {job.status === 'Completed' && job.reviewed && (
                                    <div className="job-review-status">
                                        <span className="review-complete-badge">
                                            <FaStar className="review-star-icon" /> Reviewed
                                        </span>
                                    </div>
                                )}
                            </motion.div>

                            {/* Show Review form if this job is being reviewed */}
                            {reviewingJob && reviewingJob._id === job._id && (
                                <CompletedJobReview 
                                    job={job}
                                    onSubmitReview={handleSubmitReview}
                                    onClose={handleCloseReview}
                                />
                            )}
                        </React.Fragment>
                    ))}
                </motion.div>
            ) : (
                <div className="no-jobs-container">
                    <div className="empty-state">
                        <h3>No jobs found</h3>
                        <p>You haven't posted any jobs yet.</p>
                        <button 
                            className="create-job-btn"
                            onClick={handleCreateJob}
                        >
                            <FaPlus /> Post Your First Job
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export { MyJobs };