import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import '../styles/FindWorkers.css';

const FindWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const [filteredWorkers, setFilteredWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('all');
  const [sortBy, setSortBy] = useState('experience');
  const navigate = useNavigate();

  useEffect(() => {
    // Add background styling via CSS
    document.body.classList.add('workers-background');
    
    return () => {
      document.body.classList.remove('workers-background');
    };
  }, []);

  useEffect(() => {
    const fetchWorkers = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await fetch('http://localhost:5000/api/worker/available', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        });

        if (response.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
          return;
        }

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
          setWorkers(data.workers);
          setFilteredWorkers(data.workers);
        } else {
          throw new Error(data.message || 'Failed to fetch workers');
        }
      } catch (error) {
        console.error('Error fetching workers:', error);
        setError(error.message || 'An error occurred while fetching workers');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkers();
  }, [navigate]);

  useEffect(() => {
    // Filter and sort workers whenever filters or search terms change
    let result = [...workers];
    
    // Apply skill filter
    if (selectedSkill !== 'all') {
      result = result.filter(worker => 
        worker.skills.toLowerCase().includes(selectedSkill.toLowerCase())
      );
    }
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(worker =>
        worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        worker.bio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        worker.skills.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      if (sortBy === 'experience') {
        return b.experience - a.experience;
      } else if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });
    
    setFilteredWorkers(result);
  }, [workers, searchTerm, selectedSkill, sortBy]);

  const getAllSkills = () => {
    const skillsSet = new Set();
    workers.forEach(worker => {
      worker.skills.split(',').forEach(skill => {
        skillsSet.add(skill.trim());
      });
    });
    return ['all', ...Array.from(skillsSet)];
  };

  const contactWorker = (workerId) => {
    // In a real app, this would open a messaging interface or show contact info
    alert(`Contact functionality will be implemented soon. Worker ID: ${workerId}`);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };
  
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="find-workers-container">
      <motion.div 
        className="workers-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="page-title">Find Skilled Workers</h1>
        <p className="workers-subtitle">Connect with professionals ready to help with your projects</p>
      </motion.div>

      <motion.div 
        className="workers-filters"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="search-wrapper">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by name, skills, or bio..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <i className="search-icon">🔍</i>
          </div>
        </div>

        <div className="filter-controls">
          <div className="filter-group">
            <label>Skill:</label>
            <select 
              value={selectedSkill} 
              onChange={(e) => setSelectedSkill(e.target.value)}
            >
              {getAllSkills().map(skill => (
                <option key={skill} value={skill}>
                  {skill === 'all' ? 'All Skills' : skill}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Sort by:</label>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="experience">Experience (Highest First)</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>
      </motion.div>

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading talented professionals...</p>
        </div>
      )}

      {error && (
        <motion.div 
          className="error-message"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <i className="error-icon">⚠️</i> {error}
        </motion.div>
      )}

      {!loading && !error && workers.length === 0 && (
        <motion.div 
          className="no-workers-message"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <i className="empty-icon">👥</i>
          <p>No workers are available at the moment.</p>
          <p>Check back later for new professionals!</p>
        </motion.div>
      )}

      {!loading && !error && filteredWorkers.length === 0 && workers.length > 0 && (
        <motion.div 
          className="no-workers-message"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <i className="search-icon">🔍</i>
          <p>No workers match your search criteria.</p>
          <button className="reset-filter" onClick={() => {
            setSearchTerm('');
            setSelectedSkill('all');
          }}>Reset Filters</button>
        </motion.div>
      )}

      {!loading && !error && filteredWorkers.length > 0 && (
        <motion.div 
          className="workers-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredWorkers.map((worker) => (
            <motion.div
              key={worker._id}
              className="worker-card"
              variants={cardVariants}
            >
              <div className="worker-avatar">
                {worker.profileImage ? (
                  <img src={worker.profileImage} alt={`${worker.name}`} />
                ) : (
                  <div className="avatar-placeholder">
                    {worker.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              
              <div className="worker-header">
                <h3>{worker.name}</h3>
                <div className="experience-badge">
                  <i className="exp-icon">🏆</i> {worker.experience} years
                </div>
              </div>
              
              <div className="worker-skills">
                {worker.skills.split(',').map((skill, i) => (
                  <span key={i} className="skill-tag">
                    {skill.trim()}
                  </span>
                ))}
              </div>
              
              <p className="worker-bio">{worker.bio}</p>
              
              <div className="worker-stats">
                <div className="stat-item">
                  <i className="stat-icon">⭐</i>
                  <span>{worker.rating || '4.8'}/5</span>
                </div>
                <div className="stat-item">
                  <i className="stat-icon">✓</i>
                  <span>{worker.completedJobs || '12'} jobs</span>
                </div>
              </div>
              
              <div className="worker-footer">
                <button 
                  className="view-profile-btn"
                  onClick={() => navigate(`/worker-profile/${worker._id}`)}
                >
                  View Profile
                </button>
                <button 
                  className="contact-btn"
                  onClick={() => contactWorker(worker._id)}
                >
                  Contact
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Back to top button */}
      <button
        className="back-to-top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        ↑
      </button>
    </div>
  );
};

export default FindWorkers;