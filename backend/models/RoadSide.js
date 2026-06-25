const mongoose = require('mongoose');

const RoadSideSchema = new mongoose.Schema({
  roadName: {
    type: String,
    required: true
  },
  side: {
    type: String,
    enum: ['NORTH', 'SOUTH', 'EAST', 'WEST', 'LEFT', 'RIGHT'],
    required: true
  },
  location: {
    lat: Number,
    lng: Number
  },
  passengerCount: {
    type: Number,
    default: 0
  },
  capacity: {
    type: Number,
    default: 100
  },
  densityPercentage: {
    type: Number,
    default: 0
  },
  trafficLevel: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'LOW'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('RoadSide', RoadSideSchema);