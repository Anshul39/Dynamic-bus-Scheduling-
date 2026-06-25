const express = require('express');
const router = express.Router();
const RoadSide = require('../models/RoadSide');
const ImbalanceAlert = require('../models/ImbalanceAlert');

// Submit passenger count for a specific road side
router.post('/submit', async (req, res) => {
  try {
    const { roadName, side, passengerCount, location } = req.body;
    
    // Calculate density percentage
    const capacity = 100; // Default capacity
    const densityPercentage = Math.round((passengerCount / capacity) * 100);
    
    // Determine traffic level
    let trafficLevel = 'LOW';
    if (densityPercentage >= 80) trafficLevel = 'CRITICAL';
    else if (densityPercentage >= 60) trafficLevel = 'HIGH';
    else if (densityPercentage >= 30) trafficLevel = 'MEDIUM';
    
    const roadSide = new RoadSide({
      roadName,
      side,
      passengerCount,
      location,
      densityPercentage,
      trafficLevel
    });
    
    await roadSide.save();
    
    // Check for imbalance with opposite side
    await checkImbalance(roadName, side, passengerCount);
    
    res.json({
      success: true,
      message: 'Passenger data recorded',
      data: roadSide
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all road sides data
router.get('/all', async (req, res) => {
  try {
    const data = await RoadSide.find().sort({ timestamp: -1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get imbalance alerts
router.get('/imbalances', async (req, res) => {
  try {
    const alerts = await ImbalanceAlert.find()
      .sort({ priority: -1, timestamp: -1 })
      .limit(20);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recommendations for government/operators
router.get('/recommendations', async (req, res) => {
  try {
    const recentData = await RoadSide.find()
      .sort({ timestamp: -1 })
      .limit(50);
    
    const recommendations = generateRecommendations(recentData);
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dashboard analytics
router.get('/analytics', async (req, res) => {
  try {
    const totalEntries = await RoadSide.countDocuments();
    const criticalAlerts = await ImbalanceAlert.countDocuments({ priority: 'URGENT', status: 'PENDING' });
    const roads = await RoadSide.distinct('roadName');
    
    // Calculate overall imbalance
    const imbalances = await ImbalanceAlert.find();
    const avgImbalance = imbalances.length > 0 
      ? imbalances.reduce((sum, alert) => sum + alert.imbalanceRatio, 0) / imbalances.length 
      : 0;
    
    res.json({
      totalRecords: totalEntries,
      criticalAlerts,
      totalRoads: roads.length,
      averageImbalance: avgImbalance.toFixed(2)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to check imbalance
async function checkImbalance(roadName, currentSide, currentPassengers) {
  try {
    // Find opposite side data from last 30 minutes
    const oppositeSides = ['NORTH-SOUTH', 'EAST-WEST', 'LEFT-RIGHT'];
    let oppositeSide = '';
    
    if (currentSide === 'NORTH') oppositeSide = 'SOUTH';
    else if (currentSide === 'SOUTH') oppositeSide = 'NORTH';
    else if (currentSide === 'EAST') oppositeSide = 'WEST';
    else if (currentSide === 'WEST') oppositeSide = 'EAST';
    else if (currentSide === 'LEFT') oppositeSide = 'RIGHT';
    else if (currentSide === 'RIGHT') oppositeSide = 'LEFT';
    
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    
    const oppositeData = await RoadSide.findOne({
      roadName,
      side: oppositeSide,
      timestamp: { $gte: thirtyMinutesAgo }
    }).sort({ timestamp: -1 });
    
    if (oppositeData) {
      const ratio = currentPassengers / (oppositeData.passengerCount || 1);
      
      if (ratio > 2 || ratio < 0.5) { // Significant imbalance
        const imbalanceRatio = ratio > 1 ? ratio : 1/ratio;
        
        let priority = 'LOW';
        if (imbalanceRatio > 4) priority = 'URGENT';
        else if (imbalanceRatio > 3) priority = 'HIGH';
        else if (imbalanceRatio > 2) priority = 'MEDIUM';
        
        const recommendation = generateImbalanceRecommendation(
          currentSide, 
          currentPassengers, 
          oppositeData.passengerCount, 
          ratio
        );
        
        const alert = new ImbalanceAlert({
          roadName,
          sideA: {
            side: currentSide,
            passengers: currentPassengers,
            density: Math.round((currentPassengers / 100) * 100)
          },
          sideB: {
            side: oppositeSide,
            passengers: oppositeData.passengerCount,
            density: Math.round((oppositeData.passengerCount / 100) * 100)
          },
          imbalanceRatio,
          recommendation,
          priority,
          status: 'PENDING'
        });
        
        await alert.save();
      }
    }
  } catch (error) {
    console.error('Imbalance check error:', error);
  }
}

// Helper function to generate recommendations
function generateRecommendations(data) {
  const recommendations = [];
  const roadMap = {};
  
  // Group by road
  data.forEach(item => {
    if (!roadMap[item.roadName]) {
      roadMap[item.roadName] = { [item.side]: [] };
    }
    if (!roadMap[item.roadName][item.side]) {
      roadMap[item.roadName][item.side] = [];
    }
    roadMap[item.roadName][item.side].push(item);
  });
  
  // Analyze each road
  Object.keys(roadMap).forEach(road => {
    const sides = roadMap[road];
    const sideKeys = Object.keys(sides);
    
    if (sideKeys.length >= 2) {
      const side1 = sides[sideKeys[0]];
      const side2 = sides[sideKeys[1]];
      
      if (side1.length > 0 && side2.length > 0) {
        const avg1 = side1.reduce((sum, item) => sum + item.passengerCount, 0) / side1.length;
        const avg2 = side2.reduce((sum, item) => sum + item.passengerCount, 0) / side2.length;
        
        const ratio = avg1 / (avg2 || 1);
        
        if (ratio > 2) {
          recommendations.push({
            road,
            type: 'GOVERNMENT',
            recommendation: `Consider adding temporary bus stops or increasing frequency on ${sideKeys[1]} side of ${road}`,
            priority: ratio > 3 ? 'HIGH' : 'MEDIUM'
          });
          
          recommendations.push({
            road,
            type: 'OPERATOR',
            recommendation: `Redirect 30% of buses from ${sideKeys[0]} to ${sideKeys[1]} side during peak hours`,
            priority: ratio > 3 ? 'HIGH' : 'MEDIUM'
          });
        } else if (ratio < 0.5) {
          recommendations.push({
            road,
            type: 'GOVERNMENT',
            recommendation: `Review infrastructure on ${sideKeys[0]} side of ${road} - low passenger density detected`,
            priority: 'MEDIUM'
          });
        }
      }
    }
  });
  
  return recommendations;
}

// Helper for imbalance recommendations
function generateImbalanceRecommendation(sideA, countA, countB, ratio) {
  if (ratio > 1) {
    return `High passenger density on ${sideA} side (${countA} passengers vs ${countB}). Consider increasing bus frequency on ${sideA} side.`;
  } else {
    return `High passenger density on opposite side (${countB} passengers vs ${countA}). Consider redirecting buses from ${sideA} side.`;
  }
}

module.exports = router;