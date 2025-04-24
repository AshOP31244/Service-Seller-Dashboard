const mongoose = require("mongoose");

const CustomerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  contact: { type: String, required: true },
  userType: { type: String, default: "customer" }, // Fixed userType
}, { timestamps: true });

// ✅ Prevent Overwriting the Model
const Customer = mongoose.models.Customer || mongoose.model("Customer", CustomerSchema);

module.exports = Customer;
