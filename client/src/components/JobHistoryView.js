import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaStar, FaArrowLeft } from "react-icons/fa";
import "../styles/JobHistoryView.css";

const JobHistoryView = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [completedJobs, setCompletedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedJob, setExpandedJob] = useState(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    // Check if we have a freshly submitted review
    if (location.state?.reviewSubmitted) {
      setReviewSuccess(true);
      setTimeout(() => {
        setReviewSuccess(false);
      }, 3000);
    }

    // If jobs are passed via location state, use them
    if (location.state?.completedJobs) {
      setCompletedJobs(location.state.completedJobs);
      
      // If a specific job was selected, set it as expanded
      if (location.state.selectedJobId) {
        setExpandedJob(location.state.selectedJobId);
      }
      
      setLoading(false);
    } else {
      // Otherwise fetch from API
      fetchCompletedJobs();
    }
  }, [location.state]);

  const fetchCompletedJobs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/login');
        return;
      }
      
      // Choose the appropriate endpoint based on user role
      const userRole = localStorage.getItem("userRole");
      const endpoint = userRole === "worker" 
        ? "http://localhost:5000/api/worker/jobs/completed"
        : "http://localhost:5000/api/jobs/my-jobs/completed";
      
      const response = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data && Array.isArray(data.jobs)) {
        setCompletedJobs(data.jobs);
        
        // If a specific job was selected, set it as expanded
        if (location.state?.selectedJobId) {
          setExpandedJob(location.state.selectedJobId);
        }
      } else {
        setCompletedJobs([]);
      }
    } catch (error) {
      console.error("Error fetching completed jobs:", error);
      setError("Failed to load completed jobs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const toggleJobExpand = (jobId) => {
    setExpandedJob(expandedJob === jobId ? null : jobId);
  };

  // Render star rating component
  const renderStarRating = (rating) => {
    return (
      <div className="star-rating">
        {[...Array(5)].map((_, i) => (
          <FaStar
            key={i}
            className={i < rating ? "star-filled" : "star-empty"}
            size={16}
          />
        ))}
        <span className="rating-number">{rating}/5</span>
      </div>
    );
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get the correct dashboard link based on role
  const getDashboardLink = () => {
    const userRole = localStorage.getItem("userRole");
    
    switch(userRole) {
      case "worker":
        return "/worker-dashboard";
      case "customer":
        return "/customer-dashboard";
      default:
        return "/dashboard";
    }
  };

  return (
    <div className="job-history-view-container">
      {reviewSuccess && (
        <div className="review-success-message">
          Review submitted successfully!
        </div>
      )}
      
      <div className="job-history-header">
        <button className="back-button" onClick={() => navigate(getDashboardLink())}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h1>Job History</h1>
      </div>

      {loading ? (
        <div className="loading-spinner">Loading job history...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : completedJobs.length === 0 ? (
        <div className="no-jobs-message">
          <p>You haven't completed any jobs yet.</p>
        </div>
      ) : (
        <div className="job-history-list">
          {completedJobs.map((job) => {
            const jobId = job.id || job.jobId;
            
            return (
              <div 
                key={jobId} 
                className={`job-history-item ${jobId === expandedJob ? 'expanded' : ''}`}
                onClick={() => toggleJobExpand(jobId)}
              >
                <div className="job-summary">
                  <div className="job-info">
                    <h3 className="job-title">{job.title}</h3>
                    <p className="job-client">
                      {job.workerName ? `Worker: ${job.workerName}` : job.clientName ? `Client: ${job.clientName}` : ""}
                    </p>
                    <p className="job-date">Completed: {formatDate(job.completedAt)}</p>
                  </div>
                  <div className="job-price">${job.price || job.budget || 0}</div>
                </div>
                
                {jobId === expandedJob && (
                  <div className="job-details-expanded">
                    <div className="job-description">
                      <h4>Job Description</h4>
                      <p>{job.description || "No description available."}</p>
                    </div>
                    
                    {job.review ? (
                      <div className="job-review">
                        <h4>Review</h4>
                        <div className="review-rating">
                          {renderStarRating(job.review.rating)}
                        </div>
                        <div className="review-details">
                          <p><strong>Quality:</strong> {job.review.quality || "N/A"}</p>
                          <p><strong>Punctuality:</strong> {job.review.punctuality || "N/A"}</p>
                          <p><strong>Communication:</strong> {job.review.communication || "N/A"}</p>
                        </div>
                        {job.review.comment && (
                          <div className="review-comment">
                            <p>"{job.review.comment}"</p>
                          </div>
                        )}
                        <p className="review-date">Reviewed on: {formatDate(job.review.reviewedAt)}</p>
                      </div>
                    ) : (
                      <div className="no-review">
                        <p>No review available for this job.</p>
                      </div>
                    )}
                    
                    <div className="job-details-footer">
                      <div className="job-location">
                        <p><strong>Location:</strong> {job.location || "Remote"}</p>
                      </div>
                      <div className="job-earnings">
                        <p><strong>Amount:</strong> ${job.price || job.budget || 0}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobHistoryView;