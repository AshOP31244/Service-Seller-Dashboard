import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import "../styles/ApplicationsPage.css";

const ApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    document.body.classList.add('applications-background');
    
    fetchApplications();

    return () => {
      document.body.classList.remove('applications-background');
    };
  }, []);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/jobs/applications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      if (data.success) {
        console.log('Fetched applications:', data.applications); // For debugging
        setApplications(data.applications);
      } else {
        throw new Error(data.message || 'Failed to fetch applications');
      }
    } catch (error) {
      setError(error.message);
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationStatus = async (applicationId, status) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/jobs/applications/${applicationId}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        // Update the application status in the local state
        setApplications(prevApplications =>
          prevApplications.map(app =>
            app._id === applicationId ? { ...app, status } : app
          )
        );
      } else {
        throw new Error(data.message || 'Failed to update application status');
      }
    } catch (error) {
      console.error("Error updating application status:", error);
      alert("Failed to update application status. Please try again.");
    }
  };

  const filteredApplications = applications.filter(app => {
    if (filter === "all") return true;
    return app.status === filter;
  });

  if (loading) {
    return (
      <div className="applications-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="applications-container">
        <div className="error-message">
          <i className="error-icon">⚠️</i> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="applications-container">
      <motion.div 
        className="applications-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="page-title">Job Applications</h1>
        <p className="applications-subtitle">Review and manage applications from potential candidates</p>
      </motion.div>

      <motion.div 
        className="applications-filters"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="filter-controls">
          <div className="filter-group">
            <label>Status:</label>
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Applications</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </motion.div>

      {applications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="no-applications-message"
        >
          <i className="empty-icon">📋</i>
          <p>No applications received yet.</p>
          <p>Once candidates apply for your jobs, they will appear here.</p>
        </motion.div>
      ) : filteredApplications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="no-applications-message"
        >
          <i className="filter-icon">🔍</i>
          <p>No applications match your filter criteria.</p>
          <button className="reset-filter" onClick={() => setFilter('all')}>Show All Applications</button>
        </motion.div>
      ) : (
        <motion.div 
          className="applications-grid"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, staggerChildren: 0.1 }}
        >
          {filteredApplications.map((application, index) => (
            <motion.div
              key={application._id}
              className="application-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="application-header">
                <h2>{application.job?.title || 'Untitled Job'}</h2>
                <span className={`status-badge ${application.status}`}>
                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                </span>
              </div>
              
              <div className="worker-info">
                <div className="worker-avatar">
                  {application.worker?.profileImage ? (
                    <img src={application.worker.profileImage} alt={application.worker.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {application.worker?.name ? application.worker.name.charAt(0).toUpperCase() : '?'}
                    </div>
                  )}
                </div>
                <div className="worker-details">
                  <h3>{application.worker?.name || 'Unknown Applicant'}</h3>
                  <p><i className="info-icon email">✉️</i> {application.worker?.email || 'No email provided'}</p>
                  <p><i className="info-icon phone">📱</i> {application.worker?.contact || 'No contact provided'}</p>
                </div>
              </div>

              <div className="application-details">
                <div className="detail-item">
                  <span className="detail-label">Applied On:</span>
                  <span className="detail-value">{new Date(application.appliedAt).toLocaleDateString(undefined, { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })}</span>
                </div>

                <div className="cover-letter-container">
                  <h4>Cover Letter</h4>
                  <div className="cover-letter">{application.coverLetter || 'No cover letter provided'}</div>
                </div>
              </div>

              {application.status === 'pending' && (
                <div className="action-buttons">
                  <motion.button
                    className="accept-button"
                    onClick={() => handleApplicationStatus(application._id, 'accepted')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Accept Application
                  </motion.button>
                  <motion.button
                    className="reject-button"
                    onClick={() => handleApplicationStatus(application._id, 'rejected')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Decline
                  </motion.button>
                </div>
              )}

              {application.status === 'accepted' && (
                <div className="contact-section">
                  <button className="contact-button">
                    <i className="contact-icon">📧</i> Contact Worker
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default ApplicationsPage;