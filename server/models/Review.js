const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  quality: { type: String, required: true, enum: ['Excellent', 'Good', 'Fair', 'Poor'] },
  punctuality: { type: String, required: true, enum: ['Always', 'Mostly', 'Sometimes', 'Never'] },
  communication: { type: String, required: true, enum: ['Great', 'Good', 'Okay', 'Bad'] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', reviewSchema);