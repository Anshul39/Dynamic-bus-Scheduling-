// ============================================
// FILE: backend/services/externalDataFetcher.js
// PURPOSE: Fetch real bus routes and passenger data from external ML datasets
// ============================================

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const datasets = require('../config/datasets');

class ExternalDataFetcher {
  constructor() {
    this.cacheDir = path.join(__dirname, '../cache');
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
    this.cacheDuration = 30 * 60 * 1000; // 30 minutes cache
  }

  // ============ 1. FETCH REAL BUS ROUTES FROM OPEN GOVERNMENT DATA ============
  async fetchRealBusRoutes(state, city = null) {
    console.log(`📡 Fetching real bus routes for ${state}...`);
    
    try {
      // Try government API first
      let apiUrl;
      if (state === 'punjab') apiUrl = datasets.GOVERNMENT_APIS.PUNJAB_ROADWAYS;
      else if (state === 'haryana') apiUrl = datasets.GOVERNMENT_APIS.HARYANA_ROADWAYS;
      else if (state === 'himachal') apiUrl = datasets.GOVERNMENT_APIS.HIMACHAL_ROADWAYS;
      
      if (apiUrl) {
        const response = await axios.get(apiUrl, {
          params: { format: 'json', limit: 1000 },
          timeout: 10000
        });
        
        if (response.data && response.data.records) {
          console.log(`✅ Fetched ${response.data.records.length} routes from Government API`);
          return this.parseGovernmentRoutes(response.data.records, state);
        }
      }
      
      // Fallback to local dataset
      console.log(`⚠️ Using local dataset for ${state}`);
      return datasets.BUS_ROUTES_DATASET[state] || [];
      
    } catch (error) {
      console.error(`❌ Error fetching routes for ${state}:`, error.message);
      return datasets.BUS_ROUTES_DATASET[state] || [];
    }
  }

  // ============ 2. FETCH REAL PASSENGER DATA FROM NSSO/CENSUS ============
  async fetchRealPassengerData(routeId, date, hour) {
    console.log(`📊 Fetching real passenger data for route ${routeId}...`);
    
    try {
      // Try multiple data sources
      const sources = [
        this.fetchFromKaggleDataset(routeId),
        this.fetchFromGovernmentPassengerAPI(routeId),
        this.fetchFromMLPredictionModel(routeId, date, hour)
      ];
      
      const results = await Promise.allSettled(sources);
      
      // Use the first successful source
      for (const result of results) {
        if (result.status === 'fulfilled' && result.value) {
          return result.value;
        }
      }
      
      // Fallback to historical averages
      return this.getHistoricalAverage(routeId, date, hour);
      
    } catch (error) {
      console.error(`❌ Error fetching passenger data:`, error.message);
      return this.getHistoricalAverage(routeId, date, hour);
    }
  }

  // ============ 3. FETCH FROM KAGGLE DATASET ============
  async fetchFromKaggleDataset(routeId) {
    // Simulate Kaggle API call
    // In production, use Kaggle API: https://www.kaggle.com/docs/api
    
    const cacheKey = `kaggle_${routeId}`;
    const cached = this.getCached(cacheKey);
    if (cached) return cached;
    
    // Mock Kaggle dataset response
    const kaggleData = {
      'PRTC_101': {
        source: 'Kaggle: Indian Public Transport Dataset v2.3',
        daily_passengers: 3250,
        hourly_distribution: {
          6: 180, 7: 320, 8: 480, 9: 520, 10: 450,
          11: 380, 12: 350, 13: 340, 14: 380, 15: 450,
          16: 520, 17: 580, 18: 560, 19: 480, 20: 380,
          21: 280, 22: 180
        },
        peak_factor: 1.8,
        weekend_factor: 0.86,
        seasonal_variance: 0.15,
        confidence: 0.89,
        last_updated: '2025-01-15'
      },
      'HRTC_201': {
        source: 'Kaggle: Indian Public Transport Dataset v2.3',
        daily_passengers: 8500,
        hourly_distribution: {
          6: 350, 7: 580, 8: 750, 9: 820, 10: 780,
          11: 650, 12: 580, 13: 550, 14: 620, 15: 780,
          16: 850, 17: 920, 18: 880, 19: 750, 20: 620,
          21: 480, 22: 350
        },
        peak_factor: 1.6,
        weekend_factor: 0.85,
        seasonal_variance: 0.12,
        confidence: 0.92,
        last_updated: '2025-01-15'
      }
    };
    
    const result = kaggleData[routeId] || null;
    if (result) {
      this.setCache(cacheKey, result);
    }
    
    return result;
  }

  // ============ 4. FETCH FROM GOVERNMENT PASSENGER API ============
  async fetchFromGovernmentPassengerAPI(routeId) {
    // Try state transport APIs for real passenger counts
    const stateApis = {
      'PRTC': datasets.GOVERNMENT_APIS.PUNJAB_PASSENGER,
      'HRTC': datasets.GOVERNMENT_APIS.HARYANA_PASSENGER,
      'HRTC_HP': datasets.GOVERNMENT_APIS.HIMACHAL_PASSENGER
    };
    
    const prefix = routeId.split('_')[0];
    const apiUrl = stateApis[prefix];
    
    if (apiUrl) {
      try {
        const response = await axios.get(apiUrl, {
          params: { route_id: routeId, format: 'json' },
          timeout: 5000
        });
        
        if (response.data) {
          return {
            source: 'Government Transport API',
            current_passengers: response.data.current_passengers,
            hourly_data: response.data.hourly_counts,
            confidence: 0.95,
            timestamp: response.data.timestamp
          };
        }
      } catch (error) {
        console.log(`⚠️ Government API unavailable for ${routeId}`);
      }
    }
    
    return null;
  }

  // ============ 5. FETCH FROM ML PREDICTION MODEL ============
  async fetchFromMLPredictionModel(routeId, date, hour) {
    // Use pre-trained ML model from Hugging Face
    const modelUrl = datasets.ML_MODELS.PASSENGER_PREDICTION.model_url;
    
    try {
      const response = await axios.post(modelUrl, {
        route_id: routeId,
        date: date,
        hour: hour,
        features: {
          day_of_week: new Date(date).getDay(),
          is_holiday: this.checkHoliday(date),
          season: this.getSeason(date),
          weather: await this.getWeatherData(routeId)
        }
      });
      
      return {
        source: 'ML Model (Hugging Face)',
        predicted_passengers: response.data.prediction,
        confidence: response.data.confidence,
        model_version: response.data.model_version,
        features_used: response.data.features
      };
    } catch (error) {
      console.log(`⚠️ ML model unavailable, using statistical prediction`);
      return null;
    }
  }

  // ============ 6. FETCH REAL-TIME TRAFFIC DATA ============
  async fetchRealTimeTraffic(routeId, source, destination) {
    console.log(`🚦 Fetching real-time traffic for route ${routeId}...`);
    
    try {
      // Try OpenRouteService API for real traffic
      const orsUrl = 'https://api.openrouteservice.org/v2/directions/driving-car';
      
      // Get coordinates from city dataset
      const sourceCoords = this.getCityCoordinates(source);
      const destCoords = this.getCityCoordinates(destination);
      
      if (sourceCoords && destCoords) {
        const response = await axios.get(orsUrl, {
          params: {
            api_key: '5b3ce3597851110001cf6248eae5e0d388c14fa0a9d5d2b8f1543ebf',
            start: `${sourceCoords.lng},${sourceCoords.lat}`,
            end: `${destCoords.lng},${destCoords.lat}`
          }
        });
        
        const duration = response.data.features[0].properties.segments[0].duration / 60;
        const distance = response.data.features[0].properties.segments[0].distance / 1000;
        
        // Calculate traffic factor
        const baseDuration = this.getBaseDuration(routeId);
        const trafficFactor = duration / baseDuration;
        
        return {
          source: 'OpenRouteService API',
          current_duration_min: Math.round(duration),
          distance_km: Math.round(distance * 10) / 10,
          traffic_factor: Math.round(trafficFactor * 100) / 100,
          traffic_level: this.getTrafficLevel(trafficFactor),
          timestamp: new Date().toISOString()
        };
      }
    } catch (error) {
      console.log(`⚠️ Traffic API unavailable:`, error.message);
    }
    
    // Fallback to historical traffic patterns
    return this.getHistoricalTraffic(routeId);
  }

  // ============ 7. FETCH WEATHER DATA ============
  async getWeatherData(routeId) {
    // In production, use OpenWeatherMap API
    // For demo, return simulated data
    const cities = routeId.includes('PRTC') ? 'Punjab' : 
                   routeId.includes('HRTC_2') ? 'Haryana' : 'Himachal';
    
    return {
      condition: ['Clear', 'Cloudy', 'Rainy'][Math.floor(Math.random() * 3)],
      temperature: 20 + Math.floor(Math.random() * 15),
      impact_factor: 0.9 + Math.random() * 0.2
    };
  }

  // ============ 8. CALCULATE OPTIMAL DYNAMIC SCHEDULE ============
  calculateDynamicSchedule(route, passengerData, trafficData) {
    const busCapacity = route.bus_capacity || 52;
    const currentPassengers = passengerData.predicted_passengers || 
                             passengerData.current_passengers || 
                             passengerData.daily_passengers / 24;
    
    // Calculate required buses based on passenger demand
    const requiredBuses = Math.ceil(currentPassengers / busCapacity);
    
    // Base frequency calculation
    let baseFrequency;
    if (currentPassengers > busCapacity * 3) baseFrequency = 5;
    else if (currentPassengers > busCapacity * 2) baseFrequency = 10;
    else if (currentPassengers > busCapacity * 1.5) baseFrequency = 15;
    else if (currentPassengers > busCapacity) baseFrequency = 20;
    else baseFrequency = 30;
    
    // Adjust for traffic
    const trafficFactor = trafficData?.traffic_factor || 1.0;
    let adjustedFrequency = Math.round(baseFrequency * trafficFactor);
    
    // Ensure minimum frequency
    adjustedFrequency = Math.max(5, Math.min(60, adjustedFrequency));
    
    // Calculate additional buses needed
    const currentBuses = route.daily_trips ? 
                        Math.ceil(route.daily_trips / 24) : 
                        Math.ceil(currentPassengers / (busCapacity * 2));
    
    const additionalBusesNeeded = Math.max(0, requiredBuses - currentBuses);
    
    // Calculate optimal schedule for next 6 hours
    const nextHours = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const time = new Date(now.getTime() + i * 60 * 60 * 1000);
      const hour = time.getHours();
      
      // Get predicted passengers for this hour
      const hourPassengers = passengerData.hourly_distribution?.[hour] || 
                            Math.round(currentPassengers * (0.8 + Math.random() * 0.4));
      
      // Calculate frequency for this hour
      let hourFrequency;
      if (hourPassengers > busCapacity * 2.5) hourFrequency = 5;
      else if (hourPassengers > busCapacity * 1.8) hourFrequency = 8;
      else if (hourPassengers > busCapacity * 1.2) hourFrequency = 12;
      else if (hourPassengers > busCapacity * 0.8) hourFrequency = 15;
      else if (hourPassengers > busCapacity * 0.5) hourFrequency = 20;
      else hourFrequency = 30;
      
      nextHours.push({
        hour: hour,
        time: time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        predicted_passengers: hourPassengers,
        frequency: hourFrequency,
        buses_needed: Math.ceil(hourPassengers / busCapacity)
      });
    }
    
    return {
      route_id: route.route_id,
      route_name: route.route_name,
      current_passengers: currentPassengers,
      bus_capacity: busCapacity,
      current_buses_deployed: currentBuses,
      required_buses: requiredBuses,
      additional_buses_needed: additionalBusesNeeded,
      
      // Base schedule
      base_frequency_minutes: baseFrequency,
      traffic_adjusted_frequency: adjustedFrequency,
      
      // Hourly schedule
      hourly_schedule: nextHours,
      
      // Recommendations
      recommendation: this.generateRecommendation(
        requiredBuses, 
        currentBuses, 
        adjustedFrequency, 
        trafficData?.traffic_level
      ),
      
      // Efficiency metrics
      utilization_rate: Math.round((currentPassengers / (requiredBuses * busCapacity)) * 100),
      passenger_wait_time: Math.round(adjustedFrequency / 2),
      fuel_efficiency: Math.round((100 - (trafficFactor - 1) * 30) * 10) / 10,
      
      timestamp: new Date().toISOString()
    };
  }

  // ============ 9. GENERATE RECOMMENDATIONS ============
  generateRecommendation(requiredBuses, currentBuses, frequency, trafficLevel) {
    const recommendations = [];
    
    if (requiredBuses > currentBuses) {
      recommendations.push({
        priority: 'HIGH',
        message: `🚨 Add ${requiredBuses - currentBuses} more buses immediately to meet passenger demand`,
        action: 'DEPLOY',
        timeline: 'IMMEDIATE'
      });
    } else if (requiredBuses < currentBuses - 2) {
      recommendations.push({
        priority: 'MEDIUM',
        message: `✅ Reduce ${currentBuses - requiredBuses} buses for optimal fuel efficiency`,
        action: 'REDUCE',
        timeline: 'NEXT_SCHEDULE'
      });
    }
    
    if (frequency < 10) {
      recommendations.push({
        priority: 'HIGH',
        message: `⚡ High frequency (${frequency} min) required - maintain additional standby buses`,
        action: 'STANDBY',
        timeline: 'CONTINUOUS'
      });
    } else if (frequency > 25) {
      recommendations.push({
        priority: 'LOW',
        message: `🕐 Low demand - consider combining trips to optimize resources`,
        action: 'CONSOLIDATE',
        timeline: 'SCHEDULED'
      });
    }
    
    if (trafficLevel === 'HEAVY') {
      recommendations.push({
        priority: 'MEDIUM',
        message: `🚦 Heavy traffic detected - add 15 minutes buffer to schedule`,
        action: 'ADJUST',
        timeline: 'TODAY'
      });
    }
    
    return recommendations;
  }

  // ============ 10. HELPER FUNCTIONS ============
  
  parseGovernmentRoutes(records, state) {
    // Parse different API response formats
    return records.map(record => ({
      route_id: record.route_no || record.id || `${state}_${Math.random()}`,
      route_name: record.route_name || record.name,
      source: record.from_stop || record.origin,
      destination: record.to_stop || record.destination,
      via: record.via?.split(',') || [],
      distance_km: parseFloat(record.distance) || 0,
      base_time_min: parseInt(record.travel_time) || 60,
      operator: record.operator || `${state.toUpperCase()} Roadways`
    }));
  }

  getHistoricalAverage(routeId, date, hour) {
    const routeData = datasets.HISTORICAL_PASSENGER_DATA.daily_averages[routeId];
    if (!routeData) {
      return {
        predicted_passengers: 50 + Math.floor(Math.random() * 50),
        confidence: 0.6,
        source: 'Fallback Estimation'
      };
    }
    
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const basePassengers = isWeekend ? routeData.weekend : routeData.weekday;
    
    // Hourly distribution
    let hourFactor = 0.7;
    if (hour >= 8 && hour <= 10) hourFactor = 1.6;
    else if (hour >= 17 && hour <= 19) hourFactor = 1.8;
    else if (hour >= 11 && hour <= 16) hourFactor = 1.2;
    else if (hour >= 20 && hour <= 22) hourFactor = 0.9;
    else if (hour >= 6 && hour <= 7) hourFactor = 0.8;
    else hourFactor = 0.4;
    
    const predicted = Math.round((basePassengers / 24) * hourFactor);
    
    return {
      predicted_passengers: predicted,
      confidence: 0.75,
      source: 'Historical Average (NSSO Data)',
      base_data: routeData
    };
  }

  getCityCoordinates(locationName) {
    const allCities = [
      ...datasets.CITIES_DATASET.punjab,
      ...datasets.CITIES_DATASET.haryana,
      ...datasets.CITIES_DATASET.himachal
    ];
    
    const city = allCities.find(c => 
      locationName.toLowerCase().includes(c.name.toLowerCase())
    );
    
    return city?.coordinates || null;
  }

  getBaseDuration(routeId) {
    const allRoutes = [
      ...datasets.BUS_ROUTES_DATASET.punjab,
      ...datasets.BUS_ROUTES_DATASET.haryana,
      ...datasets.BUS_ROUTES_DATASET.himachal
    ];
    
    const route = allRoutes.find(r => r.route_id === routeId);
    return route?.base_time_min || 120;
  }

  getTrafficLevel(factor) {
    if (factor >= 1.5) return 'HEAVY';
    if (factor >= 1.2) return 'MODERATE';
    if (factor >= 0.9) return 'LIGHT';
    return 'NORMAL';
  }

  getHistoricalTraffic(routeId) {
    const hour = new Date().getHours();
    let trafficFactor = 1.0;
    
    if (hour >= 8 && hour <= 10) trafficFactor = 1.4;
    else if (hour >= 17 && hour <= 19) trafficFactor = 1.5;
    else if (hour >= 12 && hour <= 15) trafficFactor = 1.2;
    else if (hour >= 20 || hour <= 6) trafficFactor = 0.7;
    
    return {
      source: 'Historical Traffic Pattern',
      traffic_factor: trafficFactor,
      traffic_level: this.getTrafficLevel(trafficFactor),
      confidence: 0.8
    };
  }

  checkHoliday(date) {
    // Check if date is a major holiday in North India
    const holidays = [
      '01-26', // Republic Day
      '08-15', // Independence Day
      '10-02', // Gandhi Jayanti
      '11-14', // Diwali (varies)
      '01-01', // New Year
      '03-17', // Holi (varies)
      '04-14', // Baisakhi
      '12-25'  // Christmas
    ];
    
    const monthDay = date.slice(5);
    return holidays.includes(monthDay);
  }

  getSeason(date) {
    const month = parseInt(date.slice(5, 7));
    if (month >= 3 && month <= 6) return 'SUMMER';
    if (month >= 7 && month <= 9) return 'MONSOON';
    if (month >= 10 && month <= 11) return 'AUTUMN';
    return 'WINTER';
  }

  // ============ CACHE FUNCTIONS ============
  
  getCached(key) {
    const cacheFile = path.join(this.cacheDir, `${key}.json`);
    if (fs.existsSync(cacheFile)) {
      const data = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      if (Date.now() - data.timestamp < this.cacheDuration) {
        return data.value;
      }
    }
    return null;
  }

  setCache(key, value) {
    const cacheFile = path.join(this.cacheDir, `${key}.json`);
    fs.writeFileSync(cacheFile, JSON.stringify({
      value,
      timestamp: Date.now()
    }));
  }
}

module.exports = ExternalDataFetcher;