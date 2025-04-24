// client/src/components/WorkerDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/WorkerDashboard.css";
import { FaUserCircle, FaBell, FaCalendarAlt, FaMoneyBillWave, FaStar } from "react-icons/fa";
import { MdWork, MdCheckCircle, MdAssignment, MdDashboard, MdOutlineExitToApp } from "react-icons/md";
import NotificationDropdown from './NotificationDropdown';

// JobHistoryCard Component
const JobHistoryCard = ({ completedJobs, onViewAllClick }) => {
  const navigate = useNavigate();
  const [expandedJob, setExpandedJob] = useState(null);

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

  const viewJobDetails = (job) => {
    navigate("/job-history-view", { 
      state: { 
        completedJobs: completedJobs,
        selectedJobId: job.id || job.jobId
      } 
    });
  };

  return (
    <motion.div 
      className="job-history-card-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div className="job-history-header">
        <h2>Job History</h2>
        <button className="view-all-btn" onClick={onViewAllClick}>
          View All
        </button>
      </div>
      <div className="job-history-list">
        {completedJobs.length > 0 ? (
          completedJobs.slice(0, 3).map((job) => (
            <div 
              key={job.id || job.jobId} 
              className={`job-history-item ${job.review ? 'with-review' : ''}`}
            >
              <div className="job-summary" onClick={() => toggleJobExpand(job.id || job.jobId)}>
                <div className="job-title">{job.title}</div>
                <div className="job-meta">
                  <span>{job.completedAt}</span>
                  <span className="job-price">${job.price}</span>
                </div>
              </div>
              
              {expandedJob === (job.id || job.jobId) && job.review && (
                <div className="job-review-preview">
                  <div className="review-rating">
                    {renderStarRating(job.review.rating)}
                  </div>
                  {job.review.comment && (
                    <div className="review-comment-preview">
                      "{job.review.comment?.substring(0, 100)}
                      {job.review.comment?.length > 100 ? '...' : ''}"
                    </div>
                  )}
                  <button 
                    className="view-details-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      viewJobDetails(job);
                    }}
                  >
                    View Details
                  </button>
                </div>
              )}
              
              {expandedJob === (job.id || job.jobId) && !job.review && (
                <div className="no-review-preview">
                  <p>No review available for this job.</p>
                  <button 
                    className="view-details-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      viewJobDetails(job);
                    }}
                  >
                    View Details
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-jobs-message">
            No completed jobs yet
          </div>
        )}
      </div>
    </motion.div>
  );
};

const WorkerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);
  const [availability, setAvailability] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [username, setUsername] = useState("Worker");
  const [recentJobs, setRecentJobs] = useState([
    {
      id: 1,
      title: "Home Cleaning Service",
      clientName: "Laura Johnson",
      completedAt: "Feb 25, 2025",
      price: 120
    },
    {
      id: 2,
      title: "Furniture Assembly",
      clientName: "Michael Chen",
      completedAt: "Feb 22, 2025",
      price: 85
    },
    {
      id: 3,
      title: "Garden Maintenance",
      clientName: "Robert Smith",
      completedAt: "Feb 18, 2025",
      price: 150
    }
  ]);

  // Fetch worker's current availability and profile when component mounts
  useEffect(() => {
    const fetchWorkerProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }
        
        const response = await fetch('http://localhost:5000/api/worker/profile', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.available !== undefined) {
            setAvailability(data.available);
          }
          if (data && data.name) {
            setUsername(data.name);
          }
        } else {
          console.error('Failed to fetch profile:', response.status);
          const workerData = JSON.parse(localStorage.getItem('workerData') || '{}');
          if (workerData.available !== undefined) {
            setAvailability(workerData.available);
          }
          if (workerData.name) {
            setUsername(workerData.name);
          }
        }
      } catch (error) {
        console.error('Error fetching worker profile:', error);
      }
    };
    
    fetchWorkerProfile();
  }, [navigate]);

  // Check for review details in location state and update recent jobs
  useEffect(() => {
    if (location.state?.reviewDetails) {
      const { reviewDetails } = location.state;
      
      // Update recentJobs if the reviewed job is in the list
      setRecentJobs(prev => 
        prev.map(job => 
          job.id === reviewDetails.jobId 
          ? { ...job, review: reviewDetails }
          : job
        )
      );
      
      // Save review to backend
      saveReviewToWorkerHistory(reviewDetails);
      
      // Fetch updated jobs including the new review
      fetchCompletedJobs();
    }
  }, [location.state]);

  // Function to save review to worker's job history
  const saveReviewToWorkerHistory = async (reviewDetails) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:5000/api/worker/jobs/${reviewDetails.jobId}/review`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reviewDetails)
      });
    } catch (error) {
      console.error('Error saving review to worker history:', error);
    }
  };

  // Fetch completed jobs with reviews
  const fetchCompletedJobs = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      
      const response = await fetch('http://localhost:5000/api/worker/jobs/completed', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data.jobs)) {
          setRecentJobs(data.jobs);
        }
      }
    } catch (error) {
      console.error('Error fetching completed jobs:', error);
    }
  };

  // Improved notification fetch function
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        return;
      }
      
      const response = await fetch('http://localhost:5000/api/worker/notifications', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setNotifications(data);
      } else if (data && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      } else {
        console.error('Unexpected notification data format:', data);
        setNotifications([]);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    }
  };

  // Improved notification fetching with polling
  useEffect(() => {
    fetchNotifications();
    fetchCompletedJobs();
    const intervalId = setInterval(fetchNotifications, 30000);
    return () => clearInterval(intervalId);
  }, []);

  // Function to toggle availability
  const toggleAvailability = async () => {
    if (isUpdating) return;
    
    try {
      setIsUpdating(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/worker/toggle-availability', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.success) {
          setAvailability(data.available);
          const workerData = JSON.parse(localStorage.getItem('workerData') || '{}');
          workerData.available = data.available;
          localStorage.setItem('workerData', JSON.stringify(workerData));
        } else {
          alert('Failed to update availability');
        }
      } else {
        alert(`Server error: ${response.status}`);
      }
    } catch (error) {
      console.error('Error updating availability:', error);
      alert('Error updating availability');
    } finally {
      setIsUpdating(false);
    }
  };

  // Mark notifications as read
  const markNotificationsAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:5000/api/worker/notifications/mark-read', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setNotifications(prev => 
        Array.isArray(prev) ? prev.map(n => ({ ...n, read: true })) : []
      );
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  // Function to check for unread notifications safely
  const hasUnreadNotifications = () => {
    return Array.isArray(notifications) && notifications.some(n => !n.read);
  };

  // Manual refresh function for notifications
  const refreshNotifications = () => {
    fetchNotifications();
  };

  // Navigate to profile with edit mode
  const goToProfile = () => {
    navigate("/worker-profile", { state: { editMode: true } });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('workerData');
    navigate("/");
  };

  // Navigate to job history page
  const goToJobHistory = () => {
    navigate("/job-history-view", { state: { completedJobs: recentJobs } });
  };

  return (
    <div className="worker-dashboard-container">
      {/* Sidebar */}
      <motion.div 
        className="sidebar"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="sidebar-header">
          <motion.div className="logo">ServiceSeller</motion.div>
        </div>
        
        <div className="user-info">
          <FaUserCircle size={50} />
          <h3>{username}</h3>
          <div className={`availability-indicator ${availability ? 'available' : 'unavailable'}`}>
            {availability ? 'Available' : 'Unavailable'}
          </div>
          <button 
            className={`availability-toggle ${availability ? 'toggle-on' : 'toggle-off'}`}
            onClick={toggleAvailability}
            disabled={isUpdating}
          >
            {isUpdating ? 'Updating...' : 'Toggle Availability'}
          </button>
        </div>

        <div className="sidebar-menu">
          <div className="menu-header">MAIN MENU</div>
          
          <div className="menu-item" onClick={() => navigate("/worker-dashboard")}>
            <MdDashboard size={20} />
            <span>Dashboard</span>
          </div>
          
          <div className="menu-item" onClick={() => navigate("/available-jobs")}>
            <MdWork size={20} />
            <span>Find Jobs</span>
          </div>
          
          <div className="menu-item" onClick={() => navigate("/accepted-jobs")}>
            <MdAssignment size={20} />
            <span>My Jobs</span>
          </div>
          
          <div className="menu-item" onClick={() => navigate("/job-history-view", { state: { completedJobs: recentJobs } })}>
             <MdCheckCircle size={20} />
             <span>Job History</span>
           </div>

          
          <div className="menu-item" onClick={goToProfile}>
            <FaUserCircle size={20} />
            <span>My Profile</span>
          </div>
          
          <div className="menu-item logout" onClick={handleLogout}>
            <MdOutlineExitToApp size={20} />
            <span>Logout</span>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Bar */}
        <motion.div 
          className="top-bar"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="page-title">
            <h1>Worker Dashboard</h1>
          </div>
          
          <div className="top-bar-actions">
            <div className="notification-container">
              <FaBell
                className={`notification-icon ${hasUnreadNotifications() ? 'has-unread' : ''}`}
                size={24}
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications) markNotificationsAsRead();
                }}
              />
              {hasUnreadNotifications() && <span className="notification-badge"></span>}
              
              {showNotifications && (
                <NotificationDropdown
                  notifications={Array.isArray(notifications) ? notifications : []}
                  onClose={() => setShowNotifications(false)}
                  onRefresh={refreshNotifications}
                />
              )}
            </div>
          </div>
        </motion.div>

        {/* Dashboard Content */}
        <div className="dashboard-content">
          {/* Welcome Section */}
          <motion.div 
            className="welcome-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="welcome-card">
              <h2>Welcome back, {username}!</h2>
              <p>{availability 
                ? 'You are currently set as available for new jobs.' 
                : 'You are currently set as unavailable for new jobs.'}
              </p>
              
              {location.state?.reviewDetails && (
                <div className="new-review-alert">
                  <MdCheckCircle size={20} />
                  <span>New review received for "{location.state.reviewDetails.title}"</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Stats Section */}
          <motion.div 
            className="stats-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="stats-grid">
              <div className="stats-card">
                <div className="stats-icon">
                  <MdWork size={30} color="#007bff" />
                </div>
                <div className="stats-info">
                  <h3>Available Jobs</h3>
                  <p className="stats-value">12</p>
                </div>
              </div>
              
              <div className="stats-card">
                <div className="stats-icon">
                  <MdAssignment size={30} color="#28a745" />
                </div>
                <div className="stats-info">
                  <h3>Active Jobs</h3>
                  <p className="stats-value">3</p>
                </div>
              </div>
              
              <div className="stats-card">
                <div className="stats-icon">
                  <FaCalendarAlt size={30} color="#ffc107" />
                </div>
                <div className="stats-info">
                  <h3>Completed Jobs</h3>
                  <p className="stats-value">{recentJobs.length}</p>
                </div>
              </div>
              
              <div className="stats-card">
                <div className="stats-icon">
                  <FaMoneyBillWave size={30} color="#17a2b8" />
                </div>
                <div className="stats-info">
                  <h3>Earnings</h3>
                  <p className="stats-value">$2,580</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Dashboard Grid with JobHistoryCard */}
          <div className="dashboard-grid">
            {/* Left Column */}
            <div className="dashboard-column">
              {/* Quick Actions */}
              <motion.div 
                className="quick-actions-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2>Quick Actions</h2>
                <div className="actions-grid">
                  <motion.div 
                    className="action-card"
                    whileHover={{ scale: 1.05, boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}
                    onClick={() => navigate("/available-jobs")}
                  >
                    <MdWork size={40} color="#007bff" />
                    <h3>Find Jobs</h3>
                    <p>Browse available jobs in your area</p>
                  </motion.div>
                  
                  <motion.div 
                    className="action-card"
                    whileHover={{ scale: 1.05, boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}
                    onClick={() => navigate("/accepted-jobs", { state: { notifications } })}
                  >
                    <MdAssignment size={40} color="#28a745" />
                    <h3>View My Jobs</h3>
                    <p>Manage your current assignments</p>
                  </motion.div>
                  
                  <motion.div 
                   className="action-card"
                 whileHover={{ scale: 1.05, boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}
                    onClick={() => navigate("/job-history-view", { state: { completedJobs: recentJobs } })}>
                    <MdCheckCircle size={40} color="#ffc107" />
                    <h3>Job History</h3>
                     <p>See your completed work and earnings</p>
                      </motion.div>
                </div>
              </motion.div>

              {/* Recent Jobs Section */}
              <motion.div 
                className="recent-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <h2>Recent Jobs</h2>
                <div className="recent-jobs-list">
                  {recentJobs.map((job) => (
                    <div key={job.id} className={`recent-job-item ${job.review ? 'with-review' : ''}`}>
                      <div className="job-details">
                        <h3>{job.title}</h3>
                        <p>Client: {job.clientName}</p>
                        <p className="job-date">Completed on {job.completedAt}</p>
                        
                        {job.review && (
                          <div className="job-review">
                            <h4>Client Review</h4>
                            <div className="review-stars">
                              <JobHistoryCard renderStarRating={job.review.rating} />
                            </div>
                            
                            {job.review.comment && (
                              <div className="review-comment">
                                <p>"{job.review.comment}"</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="job-price">${job.price}</div>
                    </div>
                  ))}
                </div>
                
                <button className="view-all-btn" onClick={() => navigate("/job-history-view", { state: { completedJobs: recentJobs } })}>
                 View All Completed Jobs
                </button>
              </motion.div>
            </div>

            {/* Right Column */}
            <div className="dashboard-column">
              <JobHistoryCard 
                completedJobs={recentJobs} 
                onViewAllClick={goToJobHistory}
              />
            </div>
          </div>

          {/* Latest Review Section */}
          {location.state?.reviewDetails && (
            <motion.div 
              className="latest-review-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h2>Latest Review</h2>
              <div className="latest-review-card">
                <div className="review-header">
                  <h3>{location.state.reviewDetails.title}</h3>
                  <div className="client-name">Client: {location.state.reviewDetails.customerName || "Unknown"}</div>
                </div>
                
                <div className="review-body">
                  <div className="overall-rating">
                    <h4>Overall Rating</h4>
                    <div className="star-rating">
                      {[...Array(5)].map((_, i) => (
                        <FaStar
                          key={i}
                          className={i < location.state.reviewDetails.rating ? "star-filled" : "star-empty"}
                          size={16}
                        />
                      ))}
                      <span className="rating-number">{location.state.reviewDetails.rating}/5</span>
                    </div>
                  </div>
                  
                  {location.state.reviewDetails.comment && (
                    <div className="review-comment">
                      <h4>Feedback</h4>
                      <p>"{location.state.reviewDetails.comment}"</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;