import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/Signup.css";

const Signup = () => {
  const [role, setRole] = useState("");
  const navigate = useNavigate();

  const handleSignup = () => {
    if (role === "admin") {
      navigate("/admin-signup");
    } else if (role === "customer") {
      navigate("/customer-signup");
    } else if (role === "worker") {
      navigate("/worker-signup");
    } else {
      alert("Please select a role before proceeding.");
    }
  };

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

  return (
    <div className="signup-page">
      <div className="brand-header">
        <div className="logo">
          <span className="logo-icon">🛠️</span>
          <h1>Service Seller</h1>
        </div>
        <p>Connect with skilled professionals for your projects</p>
      </div>

      <motion.div 
        className="signup-card"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="card-header" variants={itemVariants}>
          <h2>Create Your Account</h2>
          <p>Choose your role to get started</p>
        </motion.div>

        <motion.div className="role-selector" variants={itemVariants}>
          <label htmlFor="role-select">I want to join as:</label>
          <select 
            id="role-select"
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            className={role ? "selected" : ""}
          >
            <option value="">-- Select Your Role --</option>
            <option value="customer">Customer (Hire Professionals)</option>
            <option value="worker">Worker (Offer Services)</option>
            <option value="admin">Admin (Manage Platform)</option>
          </select>

          {role && (
            <motion.div 
              className="role-description"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
            >
              {role === "customer" && (
                <p>As a <strong>Customer</strong>, you'll be able to post jobs, hire professionals, and manage your projects.</p>
              )}
              {role === "worker" && (
                <p>As a <strong>Worker</strong>, you'll be able to offer your services, bid on projects, and build your professional profile.</p>
              )}
              {role === "admin" && (
                <p>As an <strong>Admin</strong>, you'll have access to platform management tools and user oversight.</p>
              )}
            </motion.div>
          )}
        </motion.div>

        <motion.div className="action-buttons" variants={itemVariants}>
          <button 
            className={`primary-button ${!role ? "disabled" : ""}`}
            onClick={handleSignup}
            disabled={!role}
          >
            Continue
            <span className="button-icon">→</span>
          </button>
        </motion.div>

        <motion.div className="login-link" variants={itemVariants}>
          Already have an account? <Link to="/login">Log in</Link>
        </motion.div>
      </motion.div>

      <div className="signup-footer">
        <p>By signing up, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link></p>
      </div>
    </div>
  );
};

export default Signup;