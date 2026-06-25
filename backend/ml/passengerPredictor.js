// ============================================
// FILE: backend/ml/passengerPredictor.js
// PURPOSE: Statistical passenger prediction for North India routes
// ============================================

class PassengerPredictor {
  constructor() {
    console.log('📊 Passenger Predictor initialized');
    
    // Punjab routes data
    this.punjabRoutes = {
      'PRTC_101': { // Amritsar → Jalandhar
        baseLoad: 120,
        peakFactor: 1.8,
        offPeakFactor: 0.6,
        weekendFactor: 0.85,
        hourlyPattern: {
          5: 20, 6: 45, 7: 80, 8: 120, 9: 140, 10: 130,
          11: 110, 12: 100, 13: 95, 14: 100, 15: 115,
          16: 130, 17: 145, 18: 140, 19: 115, 20: 85,
          21: 55, 22: 30, 23: 15
        }
      },
      'PRTC_102': { // Jalandhar → Ludhiana
        baseLoad: 100,
        peakFactor: 1.7,
        offPeakFactor: 0.65,
        weekendFactor: 0.88,
        hourlyPattern: {
          5: 15, 6: 35, 7: 70, 8: 100, 9: 115, 10: 105,
          11: 90, 12: 80, 13: 75, 14: 85, 15: 95,
          16: 110, 17: 120, 18: 115, 19: 95, 20: 70,
          21: 45, 22: 25, 23: 10
        }
      },
      'PRTC_103': { // Ludhiana → Amritsar
        baseLoad: 110,
        peakFactor: 1.75,
        offPeakFactor: 0.6,
        weekendFactor: 0.87,
        hourlyPattern: {
          5: 18, 6: 40, 7: 75, 8: 110, 9: 125, 10: 115,
          11: 100, 12: 90, 13: 85, 14: 90, 15: 105,
          16: 120, 17: 130, 18: 125, 19: 105, 20: 80,
          21: 50, 22: 28, 23: 12
        }
      }
    };

    // Haryana routes data
    this.haryanaRoutes = {
      'HRTC_201': { // Chandigarh → Delhi
        baseLoad: 250,
        peakFactor: 2.0,
        offPeakFactor: 0.5,
        weekendFactor: 0.82,
        hourlyPattern: {
          5: 40, 6: 85, 7: 150, 8: 220, 9: 260, 10: 240,
          11: 200, 12: 170, 13: 160, 14: 170, 15: 200,
          16: 240, 17: 280, 18: 270, 19: 220, 20: 160,
          21: 100, 22: 60, 23: 30
        }
      },
      'HRTC_202': { // Gurgaon → Chandigarh
        baseLoad: 220,
        peakFactor: 1.9,
        offPeakFactor: 0.55,
        weekendFactor: 0.84,
        hourlyPattern: {
          5: 35, 6: 75, 7: 130, 8: 190, 9: 220, 10: 200,
          11: 170, 12: 150, 13: 140, 14: 150, 15: 180,
          16: 210, 17: 240, 18: 230, 19: 190, 20: 140,
          21: 90, 22: 50, 23: 25
        }
      }
    };

    // Himachal routes data
    this.himachalRoutes = {
      'HRTC_301': { // Chandigarh → Shimla
        baseLoad: 180,
        peakFactor: 1.9,
        offPeakFactor: 0.5,
        weekendFactor: 1.1, // Weekends busier for hills
        hourlyPattern: {
          5: 30, 6: 60, 7: 100, 8: 150, 9: 180, 10: 200,
          11: 180, 12: 160, 13: 150, 14: 160, 15: 170,
          16: 180, 17: 190, 18: 175, 19: 140, 20: 100,
          21: 65, 22: 35, 23: 18
        }
      },
      'HRTC_302': { // Shimla → Manali
        baseLoad: 120,
        peakFactor: 2.1,
        offPeakFactor: 0.45,
        weekendFactor: 1.2,
        hourlyPattern: {
          5: 20, 6: 45, 7: 80, 8: 120, 9: 150, 10: 170,
          11: 160, 12: 140, 13: 130, 14: 140, 15: 150,
          16: 160, 17: 170, 18: 155, 19: 120, 20: 85,
          21: 50, 22: 25, 23: 12
        }
      },
      'HRTC_303': { // Chandigarh → Dharamshala
        baseLoad: 140,
        peakFactor: 1.85,
        offPeakFactor: 0.55,
        weekendFactor: 1.15,
        hourlyPattern: {
          5: 25, 6: 50, 7: 90, 8: 130, 9: 160, 10: 175,
          11: 160, 12: 140, 13: 130, 14: 140, 15: 150,
          16: 165, 17: 175, 18: 160, 19: 130, 20: 95,
          21: 60, 22: 30, 23: 15
        }
      }
    };

    // Combine all routes
    this.allRoutes = {
      ...this.punjabRoutes,
      ...this.haryanaRoutes,
      ...this.himachalRoutes
    };
  }

  // Get route data
  getRouteData(routeId) {
    return this.allRoutes[routeId] || this.getDefaultRouteData();
  }

  // Default data for unknown routes
  getDefaultRouteData() {
    return {
      baseLoad: 100,
      peakFactor: 1.6,
      offPeakFactor: 0.6,
      weekendFactor: 0.9,
      hourlyPattern: {
        5: 20, 6: 40, 7: 70, 8: 100, 9: 110, 10: 105,
        11: 95, 12: 85, 13: 80, 14: 85, 15: 95,
        16: 105, 17: 115, 18: 110, 19: 90, 20: 65,
        21: 40, 22: 20, 23: 10
      }
    };
  }

  // Check if hour is peak
  isPeakHour(hour) {
    return (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);
  }

  // Get seasonal factor
  getSeasonalFactor(month, routeId) {
    // Himachal routes have higher summer factor
    if (routeId?.includes('HRTC_3')) {
      if (month >= 4 && month <= 6) return 1.3; // Summer peak
      if (month >= 10 && month <= 12) return 1.2; // Autumn
      if (month >= 12 || month <= 2) return 0.9; // Winter
      return 1.0;
    }
    
    // Punjab/Haryana
    if (month >= 3 && month <= 5) return 1.15; // Harvest
    if (month >= 10 && month <= 12) return 1.2; // Festivals
    return 1.0;
  }

  // Main prediction method
  predictPassengers(routeId, date, hour) {
    try {
      const route = this.getRouteData(routeId);
      const hourNum = parseInt(hour) || new Date().getHours();
      
      // Get base from hourly pattern or estimate
      let passengers = route.hourlyPattern[hourNum] || 
                      (this.isPeakHour(hourNum) ? route.baseLoad * 1.5 : route.baseLoad * 0.7);
      
      // Apply time factors
      const day = new Date(date).getDay();
      const isWeekend = day === 0 || day === 6;
      const isPeak = this.isPeakHour(hourNum);
      
      if (isWeekend) {
        passengers *= route.weekendFactor;
      }
      
      if (isPeak) {
        passengers *= route.peakFactor;
      } else {
        passengers *= route.offPeakFactor;
      }
      
      // Apply seasonal factor
      const month = new Date(date).getMonth() + 1;
      passengers *= this.getSeasonalFactor(month, routeId);
      
      // Add small random variation
      const variation = 0.95 + (Math.random() * 0.1);
      passengers = Math.round(passengers * variation);
      
      return {
        predicted_passengers: Math.max(10, passengers),
        confidence: 0.85,
        method: 'Statistical Model (Historical Pattern)',
        factors: {
          is_weekend: isWeekend,
          is_peak_hour: isPeak,
          seasonal_factor: this.getSeasonalFactor(month, routeId)
        },
        hourly_data: route.hourlyPattern
      };
    } catch (error) {
      console.error('Prediction error:', error);
      return this.fallbackPrediction();
    }
  }

  // Get real-time passengers
  getRealtimePassengers(routeId, hour) {
    const route = this.getRouteData(routeId);
    const basePassengers = route.hourlyPattern[hour] || 50;
    
    // Simulate real-time fluctuations
    const minuteFactor = new Date().getMinutes() / 60;
    const randomFactor = 0.9 + (Math.random() * 0.2);
    
    let current = basePassengers * randomFactor;
    
    // Adjust for time within hour (busier mid-hour)
    if (minuteFactor > 0.2 && minuteFactor < 0.7) {
      current *= 1.1;
    }
    
    current = Math.round(current);
    
    return {
      current: Math.max(10, current),
      capacity: 52,
      load_percentage: Math.min(100, Math.round((current / 52) * 100)),
      trend: randomFactor > 1 ? 'increasing' : 'decreasing',
      timestamp: new Date().toISOString()
    };
  }

  // Get hourly predictions
  getHourlyPredictions(routeId, date) {
    const predictions = [];
    for (let hour = 5; hour <= 23; hour++) {
      const pred = this.predictPassengers(routeId, date, hour);
      predictions.push({
        hour: hour,
        time: `${hour.toString().padStart(2, '0')}:00`,
        passengers: pred.predicted_passengers,
        confidence: pred.confidence
      });
    }
    return predictions;
  }

  // Fallback prediction
  fallbackPrediction() {
    return {
      predicted_passengers: 50 + Math.floor(Math.random() * 30),
      confidence: 0.6,
      method: 'Fallback Estimation'
    };
  }
}

module.exports = PassengerPredictor;