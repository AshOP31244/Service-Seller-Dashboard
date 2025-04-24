import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("customer"); // Default to 'customer'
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

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const apiUrl =
      userType === "customer"
        ? "http://localhost:5000/api/customer/customer-login"
        : userType === "worker"
        ? "http://localhost:5000/api/worker/login"
        : "http://localhost:5000/api/admin/login"; // Admin API

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Invalid credentials");

      // Store token and userType from response
      localStorage.setItem("token", data.token);
      localStorage.setItem("userType", data.userType);
      
      // Store user-specific data
      if (data.userType === "worker" && data.worker) {
        localStorage.setItem("workerData", JSON.stringify(data.worker));
      } else if (data.userType === "customer" && data.customer) {
        localStorage.setItem("customerData", JSON.stringify(data.customer));
      } else if (data.userType === "admin" && data.admin) {
        localStorage.setItem("adminData", JSON.stringify(data.admin));
      }

      // Redirect based on userType
      if (data.userType === "admin") {
        navigate("/admin-dashboard");
      } else if (data.userType === "customer") {
        navigate("/customer-dashboard");
      } else if (data.userType === "worker") {
        navigate("/worker-dashboard");
      } else {
        navigate("/");
      }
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
          <h2>Welcome Back</h2>
          <p>Sign in to your account</p>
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
        
        <form onSubmit={handleLogin}>
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="userType">I am a</label>
            <select 
              id="userType"
              value={userType} 
              onChange={(e) => setUserType(e.target.value)}
              className={userType ? "selected" : ""}
            >
              <option value="customer">Customer (Hire Professionals)</option>
              <option value="worker">Worker (Offer Services)</option>
              <option value="admin">Admin (Manage Platform)</option>
            </select>
          </motion.div>

          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
            />
          </motion.div>
          
          <motion.div className="form-group" variants={itemVariants}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input-field"
            />
            <div className="forgot-password">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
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
                  Sign In
                  <span className="button-icon">→</span>
                </>
              )}
            </button>
          </motion.div>
        </form>
        
        <motion.div className="signup-link" variants={itemVariants}>
          Don't have an account? <Link to="/signup">Sign up</Link>
        </motion.div>
      </motion.div>

      <div className="login-footer">
        <p>By signing in, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link></p>
      </div>
    </div>
  );
};

export default Login;