const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer"); // ✅ Ensure correct import

const router = express.Router();

// ✅ Customer Signup Route
router.post("/customer-signup", async (req, res) => {
  try {
    const { name, email, password, contact } = req.body;
    
    // Validate input
    if (!name || !email || !password || !contact) {
      return res.status(400).json({ message: "Please fill all required fields." });
    }
    
    // Check if customer already exists
    const existingCustomer = await Customer.findOne({ email });
    if (existingCustomer) {
      return res.status(400).json({ message: "Customer already exists." });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create new customer
    const newCustomer = new Customer({
      name,
      email,
      password: hashedPassword,
      contact,
    });
    
    await newCustomer.save();
    res.status(201).json({ message: "Customer signup successful!" });
  } catch (error) {
    console.error("❌ Customer Signup Error:", error);
    res.status(500).json({ message: "Signup failed. Please try again later." });
  }
});

// ✅ Customer Login Route
router.post("/customer-login", async (req, res) => {
  try {
    console.log("Login attempt for:", req.body.email);
    
    // Check if customer exists
    const customer = await Customer.findOne({ email: req.body.email });
    if (!customer) {
      return res.status(400).json({ message: "Customer not found." });
    }
    
    // Compare password
    const isMatch = await bcrypt.compare(req.body.password, customer.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials." });
    }
    
    // Generate JWT Token without expiration
    const token = jwt.sign(
      { id: customer._id, userType: "customer" },
      process.env.JWT_SECRET
      // Removed expiresIn: "1h" to make the token never expire
    );
    
    res.json({ message: "Customer login successful!", token, userType: "customer" });
  } catch (error) {
    console.error("❌ Customer Login Error:", error);
    console.error("Error details:", error.stack);
    res.status(500).json({ message: "Login failed. Please try again later." });
  }
});

module.exports = router;