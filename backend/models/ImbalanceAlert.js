const mongoose = require('mongoose');

const ImbalanceAlertSchema = new mongoose.Schema({
  roadName: String,
  sideA: {
    side: String,
    passengers: Number,
    density: Number
  },
  sideB: {
    side: String,
    passengers: Number,
    density: Number
  },
  imbalanceRatio: Number,
  recommendation: String,
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
  },
  status: {
    type: String,
    enum: ['PENDING', 'PROCESSED', 'RESOLVED'],
    default: 'PENDING'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ImbalanceAlert', ImbalanceAlertSchema);