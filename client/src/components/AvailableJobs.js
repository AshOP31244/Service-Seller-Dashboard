import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/AvailableJobs.css";

const AvailableJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [coverLetter, setCoverLetter] = useState("");
    const [selectedJobId, setSelectedJobId] = useState(null);
    const [isApplying, setIsApplying] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [filterCategory, setFilterCategory] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetchJobs();
        // Add background styling via CSS
        document.body.classList.add('jobs-background');
        
        return () => {
            document.body.classList.remove('jobs-background');
        };
    }, [navigate]);

    const fetchJobs = async () => {
        setError(null);
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/login");
                return;
            }

            const response = await fetch("http://localhost:5000/api/jobs/available", {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
            });

            if (response.status === 401) {
                localStorage.removeItem("token");
                navigate("/login");
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            if (data.success) {
                setJobs(data.jobs);
            } else {
                throw new Error(data.message || 'Failed to fetch jobs');
            }
        } catch (error) {
            console.error("Error fetching available jobs:", error);
            setError(error.message || "Failed to load jobs");
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (jobId) => {
        const job = jobs.find(j => j._id === jobId);
        if (new Date(job.deadline) < new Date()) {
            setError("This job has expired");
            return;
        }
        setSelectedJobId(jobId);
        setIsApplying(true);
    };

    const handleSubmitApplication = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);
        
        try {
            const token = localStorage.getItem("token");
            
            if (!token) {
                throw new Error("Please log in to apply for jobs");
            }
    
            if (!coverLetter || coverLetter.trim().length < 50) {
                throw new Error("Please provide a cover letter of at least 50 characters");
            }
    
            const response = await fetch(`http://localhost:5000/api/jobs/apply/${selectedJobId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ coverLetter: coverLetter.trim() })
            });
    
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `Error: ${response.status}`);
            }
    
            setCoverLetter("");
            setSelectedJobId(null);
            setIsApplying(false);
            
            // Use a more professional notification
            const notification = document.createElement('div');
            notification.className = 'success-notification';
            notification.textContent = 'Application submitted successfully!';
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.add('fade-out');
                setTimeout(() => document.body.removeChild(notification), 500);
            }, 3000);
            
            await fetchJobs();
    
        } catch (error) {
            console.error("Application error:", error);
            setError(error.message || "Failed to submit application");
        } finally {
            setSubmitLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getCategories = () => {
        const categories = jobs.map(job => job.category);
        return ["all", ...new Set(categories)];
    };

    const filteredJobs = jobs
        .filter(job => filterCategory === "all" || job.category === filterCategory)
        .filter(job => 
            job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.location.toLowerCase().includes(searchTerm.toLowerCase())
        );

    const isJobExpired = (deadline) => new Date(deadline) < new Date();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { 
            opacity: 1,
            transition: { 
                staggerChildren: 0.1 
            }
        }
    };
    
    const jobCardVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="available-jobs-container">
            <motion.div 
                className="jobs-header"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="page-title">Available Jobs</h1>
                <p className="jobs-subtitle">Discover opportunities that match your skills and interests</p>
            </motion.div>

            <motion.div 
                className="jobs-filters"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search jobs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <i className="search-icon">🔍</i>
                </div>
                <div className="category-filter">
                    <select 
                        value={filterCategory} 
                        onChange={(e) => setFilterCategory(e.target.value)}
                    >
                        {getCategories().map(category => (
                            <option key={category} value={category}>
                                {category.charAt(0).toUpperCase() + category.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
            </motion.div>

            {loading && (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading available jobs...</p>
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

            {!loading && !error && jobs.length === 0 && (
                <motion.div 
                    className="no-jobs-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <i className="empty-icon">📋</i>
                    <p>No jobs are available at the moment.</p>
                    <p>Check back later for new opportunities!</p>
                </motion.div>
            )}

            {!loading && !error && filteredJobs.length === 0 && jobs.length > 0 && (
                <motion.div 
                    className="no-jobs-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <i className="search-icon">🔍</i>
                    <p>No jobs match your search criteria.</p>
                    <button className="reset-filter" onClick={() => {
                        setFilterCategory("all");
                        setSearchTerm("");
                    }}>Reset Filters</button>
                </motion.div>
            )}

            {!loading && !error && filteredJobs.length > 0 && (
                <motion.div 
                    className="jobs-list"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {filteredJobs.map((job) => {
                        const expired = isJobExpired(job.deadline);
                        return (
                            <motion.div 
                                key={job._id}
                                className={`job-card ${expired ? 'expired-job' : ''}`}
                                variants={jobCardVariants}
                            >
                                {expired && <div className="expired-badge">Expired</div>}
                                <div className="job-header">
                                    <h2>{job.title}</h2>
                                    <span className="job-category">{job.category}</span>
                                </div>
                                <p className="job-description">{job.description}</p>
                                <div className="job-details">
                                    <div className="detail-item">
                                        <i className="detail-icon">💰</i>
                                        <p><strong>Budget:</strong> ${job.budget.toLocaleString()}</p>
                                    </div>
                                    <div className="detail-item">
                                        <i className="detail-icon">🗓️</i>
                                        <p><strong>Deadline:</strong> {formatDate(job.deadline)}</p>
                                    </div>
                                    <div className="detail-item">
                                        <i className="detail-icon">📍</i>
                                        <p><strong>Location:</strong> {job.location}</p>
                                    </div>
                                    <div className="detail-item">
                                        <i className="detail-icon">👤</i>
                                        <p><strong>Posted by:</strong> {job.postedBy.name}</p>
                                    </div>
                                </div>
                                <button 
                                    className={`apply-button ${expired ? 'expired-button' : ''}`}
                                    onClick={() => handleApply(job._id)}
                                    disabled={isApplying || expired}
                                >
                                    {expired ? 'Job Expired' : 'Apply Now'}
                                </button>
                            </motion.div>
                        );
                    })}
                </motion.div>
            )}

            {isApplying && (
                <div className="application-modal-overlay">
                    <motion.div 
                        className="application-modal"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                    >
                        <div className="modal-header">
                            <h2>Apply for Job</h2>
                            <button 
                                className="close-modal"
                                onClick={() => {
                                    setIsApplying(false);
                                    setError(null);
                                    setCoverLetter("");
                                }}
                                disabled={submitLoading}
                            >
                                ×
                            </button>
                        </div>
                        <form onSubmit={handleSubmitApplication}>
                            <div className="form-group">
                                <label htmlFor="coverLetter">Cover Letter</label>
                                <textarea
                                    id="coverLetter"
                                    value={coverLetter}
                                    onChange={(e) => setCoverLetter(e.target.value)}
                                    placeholder="Introduce yourself and explain why you're a good fit for this position..."
                                    required
                                    minLength={50}
                                    maxLength={1000}
                                />
                                <div className="char-counter">
                                    {coverLetter.length}/1000 characters
                                    {coverLetter.length < 50 && (
                                        <span className="min-chars-warning"> (minimum 50 characters required)</span>
                                    )}
                                </div>
                            </div>
                            <div className="modal-buttons">
                                <button 
                                    type="submit" 
                                    className="submit-button"
                                    disabled={submitLoading || coverLetter.length < 50}
                                >
                                    {submitLoading ? (
                                        <>
                                            <span className="spinner-small"></span>
                                            Submitting...
                                        </>
                                    ) : (
                                        'Submit Application'
                                    )}
                                </button>
                                <button 
                                    type="button" 
                                    className="cancel-button"
                                    onClick={() => {
                                        setIsApplying(false);
                                        setError(null);
                                        setCoverLetter("");
                                    }}
                                    disabled={submitLoading}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export { AvailableJobs };