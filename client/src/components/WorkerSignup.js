import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/Login.css";

const WorkerSignup = () => {
  const [workerData, setWorkerData] = useState({
    name: "",
    email: "",
    password: "",
    skills: "",
    experience: "",
    contact: "",
    location: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        when: "beforeChildren",
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setWorkerData({ ...workerData, [name]: value });
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/worker/signup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(workerData),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Signup failed");

      // Redirect to login after successful signup
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="brand-header">
        <div className="logo">
          <span className="logo-icon">🛠️</span>
          <h1>Service Seller</h1>
        </div>
        <p>Connect with skilled professionals for your projects</p>
      </div>

      <motion.div 
        className="login-card"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="card-header" variants={itemVariants}>
          <h2>Professional Registration</h2>
          <p>Create your service provider account</p>
        </motion.div>
        
        {error && (
          <motion.div 
            className="error-alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.3 }}
          >
            <span className="error-icon">⚠️</span>
            <p>{error}</p>
          </motion.div>
        )}
        
        <form onSubmit={handleSubmit}>
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={workerData.name}
              onChange={handleChange}
              required
              className="input-field"
            />
          </motion.div>

          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={workerData.email}
              onChange={handleChange}
              required
              className="input-field"
            />
          </motion.div>
          
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="Create a secure password"
              value={workerData.password}
              onChange={handleChange}
              required
              className="input-field"
            />
          </motion.div>
          
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="skills">Skills</label>
            <input
              id="skills"
              type="text"
              name="skills"
              placeholder="e.g., Plumbing, Carpentry, Electrical"
              value={workerData.skills}
              onChange={handleChange}
              required
              className="input-field"
            />
          </motion.div>
          
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="experience">Years of Experience</label>
            <input
              id="experience"
              type="number"
              name="experience"
              placeholder="Enter years of experience"
              value={workerData.experience}
              onChange={handleChange}
              required
              className="input-field"
            />
          </motion.div>
          
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="contact">Contact Number</label>
            <input
              id="contact"
              type="tel"
              name="contact"
              placeholder="Enter your contact number"
              value={workerData.contact}
              onChange={handleChange}
              required
              className="input-field"
            />
          </motion.div>
          
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="location">Location</label>
            <input
              id="location"
              type="text"
              name="location"
              placeholder="City, State"
              value={workerData.location}
              onChange={handleChange}
              required
              className="input-field"
            />
          </motion.div>
          
          <motion.div className="action-buttons" variants={itemVariants}>
            <button 
              type="submit" 
              className="primary-button"
              disabled={loading}
            >
              {loading ? (
                <div className="button-loader">
                  <span className="loader-dot"></span>
                  <span className="loader-dot"></span>
                  <span className="loader-dot"></span>
                </div>
              ) : (
                <>
                  Create Professional Account
                  <span className="button-icon">→</span>
                </>
              )}
            </button>
          </motion.div>
        </form>
        
        <motion.div className="signup-link" variants={itemVariants}>
          Already have an account? <Link to="/login">Sign in</Link>
        </motion.div>
      </motion.div>

      <div className="login-footer">
        <p>By signing up, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link></p>
      </div>
    </div>
  );
};

export default WorkerSignup;