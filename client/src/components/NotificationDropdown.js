import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const NotificationDropdown = ({ notifications, onClose, onRefresh }) => {
  const navigate = useNavigate();
  const [expandedNotifications, setExpandedNotifications] = useState({});

  // Debug log
  console.log('Rendering notifications:', notifications);

  // Filter and separate application notifications from other notifications
  const applicationNotifications = Array.isArray(notifications) 
    ? notifications.filter(notification => 
        notification.message && notification.message.includes('application')
      )
    : [];
  
  const otherNotifications = Array.isArray(notifications)
    ? notifications.filter(notification => 
        !notification.message || !notification.message.includes('application')
      )
    : [];

  // Toggle expanded state for a notification
  const toggleExpand = (id) => {
    setExpandedNotifications(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Handle click on a job notification to view details
  const handleJobClick = (jobId) => {
    if (jobId) {
      navigate(`/job-details/${jobId}`);
      onClose();
    }
  };

  // Handle refresh button click
  const handleRefresh = () => {
    if (typeof onRefresh === 'function') {
      onRefresh();
    }
  };

  return (
    <motion.div
      className="notification-dropdown"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      <div className="notification-header">
        <h3>Notifications</h3>
        <div className="notification-actions">
          <button onClick={handleRefresh} className="refresh-btn">↻</button>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>
      </div>
      
      {applicationNotifications.length > 0 && (
        <div className="application-notifications">
          <h4>Application Updates</h4>
          {applicationNotifications.map(notification => (
            <div 
              key={notification._id} 
              className={`notification-item application-notification ${!notification.read ? 'unread' : ''}`}
              onClick={() => toggleExpand(notification._id)}
            >
              <div className="notification-content">
                <p>{notification.message}</p>
                <small>{new Date(notification.createdAt).toLocaleDateString()}</small>
              </div>
              
              {expandedNotifications[notification._id] && notification.relatedJob && (
                <div className="notification-details">
                  <button 
                    className="view-job-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJobClick(notification.relatedJob._id)
                    }}
                  >
                    View Job Details
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      {otherNotifications.length > 0 && (
        <div className="other-notifications">
          <h4>Other Notifications</h4>
          {otherNotifications.map(notification => (
            <div key={notification._id} className={`notification-item ${!notification.read ? 'unread' : ''}`}>
              <p>{notification.message}</p>
              <small>{new Date(notification.createdAt).toLocaleDateString()}</small>
            </div>
          ))}
        </div>
      )}
      
      {(!Array.isArray(notifications) || notifications.length === 0) && (
        <div className="no-notifications">No new notifications</div>
      )}
    </motion.div>
  );
};

export default NotificationDropdown;