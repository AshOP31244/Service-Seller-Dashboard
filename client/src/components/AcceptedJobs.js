// client/src/components/AcceptedJobs.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import '../styles/WorkerDashboard.css';
import { MdAssignment, MdCheckCircle } from 'react-icons/md';

const AcceptedJobs = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState(location.state?.notifications || []);
  const [completedJobs, setCompletedJobs] = useState(new Set());

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await fetch('http://localhost:5000/api/worker/notifications', {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
        if (response.ok) {
          const data = await response.json();
          setNotifications(data.notifications || []);
        } else {
          console.error('Failed to fetch notifications:', response.status);
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchNotifications();
  }, [navigate]);

  const handleJobComplete = async (jobId, jobTitle) => {
    console.log('Attempting to complete job:', { jobId, jobTitle }); // Debug log
    if (!jobId) {
      console.error('Job ID is undefined');
      alert('Invalid job ID');
      return;
    }
  
    try {
      const token = localStorage.getItem('token');
      // First, get the current worker's information
      const workerResponse = await fetch('http://localhost:5000/api/worker/profile', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  
      const workerData = await workerResponse.json();
console.log('Worker profile response:', workerData); // Debug log to see actual structure
    
// Try both potential structures
const workerId = workerData._id || workerData.worker?._id;
const workerName = workerData.name || workerData.worker?.name || 'Worker Name';

if (!workerId) {
  console.error('Worker ID not found in profile, data:', workerData);
  alert('Could not retrieve worker information. Please try again.');
  return;
}
  
      // Now mark the job as complete
      const response = await fetch(`http://localhost:5000/api/worker/jobs/${jobId}/complete`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          workerId: workerId,
          workerName: workerName
        })
      });
  
      const responseData = await response.json();
      console.log('Server response:', responseData);
  
      if (response.ok) {
        setCompletedJobs(prev => new Set([...prev, jobId]));
        navigate('/dashboard', {
          state: {
            completedJob: {
              jobId,
              title: jobTitle,
              completedAt: new Date().toISOString(),
              workerId: workerId,
              workerName: workerName
            }
          }
        });
        alert('Job marked as completed successfully!');
      } else {
        console.error('Failed to mark job as completed:', response.status, responseData.message);
        alert(`Failed to mark job as completed: ${responseData.message || response.status}`);
      }
    } catch (error) {
      console.error('Error marking job as completed:', error);
      alert('Error marking job as completed.');
    }
  };

  const applicationNotifications = Array.isArray(notifications)
    ? notifications.filter(n => n.message && n.message.includes('application'))
    : [];

  return (
    <div className="worker-dashboard-container">
      <motion.div 
        className="sidebar"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Sidebar content */}
      </motion.div>

      <div className="main-content">
        <motion.div 
          className="top-bar"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="page-title">
            <h1>My Jobs</h1>
          </div>
        </motion.div>

        <div className="dashboard-content">
          {applicationNotifications.length > 0 && (
            <motion.div
              className="recent-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2>Application Status Updates</h2>
              <div className="recent-jobs-list">
                {applicationNotifications.map(notification => (
                  <div key={notification._id} className="recent-job-item">
                    <div className="job-details">
                      <h3>{notification.message}</h3>
                      <p className="job-date">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {notification.relatedJob && (
                      <button
                        className={`view-all-btn ${completedJobs.has(notification.relatedJob._id) ? 'success-btn' : ''}`}
                        onClick={() => handleJobComplete(notification.relatedJob._id, notification.message.split('"')[1])}
                        disabled={completedJobs.has(notification.relatedJob._id)}
                      >
                        {completedJobs.has(notification.relatedJob._id) ? (
                          <>
                            <MdCheckCircle className="inline mr-1" /> Successful
                          </>
                        ) : (
                          'Job Completed'
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcceptedJobs;