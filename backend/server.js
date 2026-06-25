const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ============ MUTABLE ROUTE DATABASE ============
let allRoutesData = [
  // PUNJAB ROUTES
  { id: 'PB101', name: 'Amritsar → Jalandhar', from: 'Amritsar', to: 'Jalandhar', via: ['Beas', 'Kartarpur'], distance: '85 km', duration: '2 hours', busTypes: ['Volvo AC', 'Ordinary', 'Deluxe'], fare: '₹150-250', frequency: 'Every 20 min', operator: 'PRTC', peakHours: ['08:00-10:00', '17:00-19:00'], amenities: ['Charging Point', 'Water Bottle'], loadData: { peak: 120, offPeak: 45 }, depot: 'Amritsar Depot, GT Road', routeType: 'commercial', minBuses: 2, dailyRevenue: 42000, dailyCost: 28000 },
  { id: 'PB102', name: 'Jalandhar → Ludhiana', from: 'Jalandhar', to: 'Ludhiana', via: ['Phillaur'], distance: '62 km', duration: '1.5 hours', busTypes: ['Volvo AC', 'Ordinary'], fare: '₹100-180', frequency: 'Every 15 min', operator: 'PRTC', peakHours: ['07:00-09:00', '16:00-18:00'], amenities: ['Charging Point'], loadData: { peak: 100, offPeak: 40 }, depot: 'Jalandhar Depot, Nakodar Rd', routeType: 'commercial', minBuses: 2, dailyRevenue: 35000, dailyCost: 22000 },
  { id: 'PB103', name: 'Ludhiana → Amritsar', from: 'Ludhiana', to: 'Amritsar', via: ['Jalandhar', 'Phagwara'], distance: '132 km', duration: '3 hours', busTypes: ['Volvo AC', 'Deluxe', 'Ordinary'], fare: '₹200-350', frequency: 'Every 30 min', operator: 'PRTC', peakHours: ['06:00-08:00', '15:00-17:00'], amenities: ['Charging Point', 'Water Bottle'], loadData: { peak: 140, offPeak: 50 }, depot: 'Ludhiana Central Depot', routeType: 'commercial', minBuses: 2, dailyRevenue: 55000, dailyCost: 35000 },
  { id: 'PB104', name: 'Patiala → Bathinda', from: 'Patiala', to: 'Bathinda', via: ['Sangrur', 'Barnala'], distance: '148 km', duration: '3.5 hours', busTypes: ['Deluxe', 'Ordinary'], fare: '₹180-280', frequency: 'Every 45 min', operator: 'PRTC', peakHours: ['07:00-09:00', '16:00-18:00'], amenities: ['Charging Point'], loadData: { peak: 80, offPeak: 30 }, depot: 'Patiala Depot, Lehal', routeType: 'social', minBuses: 3, dailyRevenue: 18000, dailyCost: 28000 },
  { id: 'PB105', name: 'Bathinda → Amritsar', from: 'Bathinda', to: 'Amritsar', via: ['Moga', 'Jalandhar'], distance: '215 km', duration: '5 hours', busTypes: ['Volvo AC', 'Deluxe'], fare: '₹350-500', frequency: 'Every 60 min', operator: 'PRTC', peakHours: ['06:00-08:00', '17:00-19:00'], amenities: ['Charging Point', 'Water Bottle', 'Snacks'], loadData: { peak: 90, offPeak: 35 }, depot: 'Bathinda Depot, Thermal Plant Rd', routeType: 'social', minBuses: 2, dailyRevenue: 22000, dailyCost: 38000 },

  // HARYANA ROUTES
  { id: 'HR201', name: 'Chandigarh → Delhi', from: 'Chandigarh', to: 'Delhi', via: ['Ambala', 'Panipat', 'Sonipat'], distance: '250 km', duration: '5 hours', busTypes: ['Volvo AC', 'Deluxe', 'Ordinary'], fare: '₹400-700', frequency: 'Every 15 min', operator: 'HRTC', peakHours: ['06:00-09:00', '16:00-19:00'], amenities: ['Charging Point', 'Water Bottle', 'TV', 'Snacks'], loadData: { peak: 250, offPeak: 100 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'commercial', minBuses: 3, dailyRevenue: 145000, dailyCost: 85000 },
  { id: 'HR202', name: 'Gurgaon → Chandigarh', from: 'Gurgaon', to: 'Chandigarh', via: ['Delhi', 'Panipat', 'Ambala'], distance: '260 km', duration: '5.5 hours', busTypes: ['Volvo AC', 'Deluxe'], fare: '₹450-750', frequency: 'Every 20 min', operator: 'HRTC', peakHours: ['07:00-10:00', '15:00-18:00'], amenities: ['Charging Point', 'Water Bottle', 'TV'], loadData: { peak: 200, offPeak: 85 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'commercial', minBuses: 2, dailyRevenue: 112000, dailyCost: 72000 },
  { id: 'HR203', name: 'Faridabad → Gurgaon', from: 'Faridabad', to: 'Gurgaon', via: ['Delhi', 'MG Road'], distance: '45 km', duration: '1.5 hours', busTypes: ['Ordinary', 'Deluxe'], fare: '₹70-120', frequency: 'Every 10 min', operator: 'HRTC', peakHours: ['08:00-11:00', '17:00-20:00'], amenities: ['Charging Point'], loadData: { peak: 150, offPeak: 60 }, depot: 'Faridabad Depot, NIT', routeType: 'commercial', minBuses: 2, dailyRevenue: 28000, dailyCost: 18000 },
  { id: 'HR204', name: 'Panchkula → Chandigarh', from: 'Panchkula', to: 'Chandigarh', via: ['Sector 20', 'Sector 5'], distance: '12 km', duration: '30 min', busTypes: ['Ordinary', 'Deluxe'], fare: '₹20-40', frequency: 'Every 5 min', operator: 'CTU', peakHours: ['08:00-10:00', '17:00-19:00'], amenities: [], loadData: { peak: 80, offPeak: 30 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'social', minBuses: 4, dailyRevenue: 8000, dailyCost: 15000 },
  { id: 'HR205', name: 'Chandigarh → Panchkula', from: 'Chandigarh', to: 'Panchkula', via: ['Sector 17', 'Sector 22'], distance: '12 km', duration: '30 min', busTypes: ['Ordinary', 'Deluxe'], fare: '₹20-40', frequency: 'Every 5 min', operator: 'CTU', peakHours: ['08:00-10:00', '17:00-19:00'], amenities: [], loadData: { peak: 80, offPeak: 30 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'social', minBuses: 4, dailyRevenue: 8000, dailyCost: 15000 },

  // HIMACHAL ROUTES
  { id: 'HP301', name: 'Chandigarh → Shimla', from: 'Chandigarh', to: 'Shimla', via: ['Parwanoo', 'Solan', 'Kandaghat'], distance: '115 km', duration: '3.5 hours', busTypes: ['Volvo AC', 'Deluxe', 'Ordinary'], fare: '₹250-400', frequency: 'Every 30 min', operator: 'HRTC', peakHours: ['06:00-09:00', '15:00-18:00'], amenities: ['Charging Point', 'Water Bottle', 'TV'], loadData: { peak: 180, offPeak: 70 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'commercial', minBuses: 2, dailyRevenue: 72000, dailyCost: 48000 },
  { id: 'HP302', name: 'Shimla → Manali', from: 'Shimla', to: 'Manali', via: ['Mandi', 'Kullu', 'Bhuntar'], distance: '250 km', duration: '7 hours', busTypes: ['Volvo AC', 'Deluxe'], fare: '₹500-800', frequency: 'Every 60 min', operator: 'HRTC', peakHours: ['05:00-07:00', '14:00-16:00'], amenities: ['Charging Point', 'Water Bottle', 'Snacks'], loadData: { peak: 160, offPeak: 60 }, depot: 'Shimla Depot, Cart Rd', routeType: 'commercial', minBuses: 1, dailyRevenue: 68000, dailyCost: 55000 },
  { id: 'HP303', name: 'Chandigarh → Dharamshala', from: 'Chandigarh', to: 'Dharamshala', via: ['Kangra', 'Palampur'], distance: '240 km', duration: '6.5 hours', busTypes: ['Volvo AC', 'Deluxe'], fare: '₹450-700', frequency: 'Every 45 min', operator: 'HRTC', peakHours: ['05:00-07:00', '13:00-15:00'], amenities: ['Charging Point', 'Water Bottle'], loadData: { peak: 140, offPeak: 55 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'commercial', minBuses: 1, dailyRevenue: 62000, dailyCost: 47000 },
  { id: 'HP304', name: 'Chandigarh → Manali', from: 'Chandigarh', to: 'Manali', via: ['Mandi', 'Kullu'], distance: '310 km', duration: '8 hours', busTypes: ['Volvo AC Sleeper', 'Deluxe'], fare: '₹600-900', frequency: 'Every 2 hours', operator: 'HRTC', peakHours: ['06:00-08:00', '22:00-23:00'], amenities: ['Charging Point', 'Water Bottle', 'Blanket'], loadData: { peak: 200, offPeak: 80 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'commercial', minBuses: 1, dailyRevenue: 85000, dailyCost: 58000 },
  { id: 'HP305', name: 'Chandigarh → Una', from: 'Chandigarh', to: 'Una', via: ['Panchkula', 'Nangal'], distance: '140 km', duration: '3.5 hours', busTypes: ['Deluxe', 'Ordinary'], fare: '₹200-300', frequency: 'Every 45 min', operator: 'HRTC', peakHours: ['07:00-09:00', '16:00-18:00'], amenities: ['Charging Point'], loadData: { peak: 90, offPeak: 35 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'social', minBuses: 3, dailyRevenue: 24000, dailyCost: 32000 },
  { id: 'HP306', name: 'Chandigarh → Baddi', from: 'Chandigarh', to: 'Baddi', via: ['Panchkula', 'Nalagarh'], distance: '60 km', duration: '1.5 hours', busTypes: ['Deluxe', 'Ordinary'], fare: '₹80-150', frequency: 'Every 30 min', operator: 'HRTC', peakHours: ['08:00-10:00', '16:00-18:00'], amenities: ['Charging Point'], loadData: { peak: 70, offPeak: 25 }, depot: 'Sector-43 ISBT, Chandigarh', routeType: 'social', minBuses: 2, dailyRevenue: 12000, dailyCost: 18000 }
];

// In-memory caching for real-time dispatch adjustments and load overrides
let dispatches = {}; // Key: routeId + '-' + hour, Value: extra buses dispatched (number)
let passengerOverrides = {}; // Key: routeId + '-' + hour, Value: custom passenger count (number)

// ============ IDEA 3: INCIDENT MANAGEMENT ============
let incidents = {}; // Key: routeId, Value: { severity, duration, affectedUntil, alternateRoutes, message, activatedAt }

// ============ IDEA 4: CREW DATA PER DEPOT ============
let crewData = {
  'Sector-43 ISBT, Chandigarh':       { drivers: 22, conductors: 20, onLeave: 3, overtime: 4 },
  'Amritsar Depot, GT Road':           { drivers: 12, conductors: 11, onLeave: 1, overtime: 2 },
  'Jalandhar Depot, Nakodar Rd':       { drivers: 10, conductors: 9,  onLeave: 2, overtime: 1 },
  'Ludhiana Central Depot':            { drivers: 14, conductors: 13, onLeave: 0, overtime: 3 },
  'Patiala Depot, Lehal':              { drivers: 8,  conductors: 7,  onLeave: 1, overtime: 0 },
  'Bathinda Depot, Thermal Plant Rd':  { drivers: 7,  conductors: 6,  onLeave: 0, overtime: 1 },
  'Faridabad Depot, NIT':              { drivers: 9,  conductors: 8,  onLeave: 2, overtime: 0 },
  'Shimla Depot, Cart Rd':             { drivers: 6,  conductors: 6,  onLeave: 0, overtime: 1 }
};

// ============ IDEA 5: HOLIDAY DATABASE ============
const holidays = [
  { name: 'Lohri',          date: '2025-01-13', demandMultiplier: 1.3 },
  { name: 'Republic Day',   date: '2025-01-26', demandMultiplier: 1.5 },
  { name: 'Holi',           date: '2025-03-25', demandMultiplier: 1.7 },
  { name: 'Baisakhi',       date: '2025-04-13', demandMultiplier: 1.9 },
  { name: 'Eid ul-Fitr',    date: '2025-03-31', demandMultiplier: 1.5 },
  { name: 'Independence Day', date: '2025-08-15', demandMultiplier: 1.6 },
  { name: 'Dussehra',       date: '2025-10-02', demandMultiplier: 1.7 },
  { name: 'Diwali',         date: '2025-10-20', demandMultiplier: 2.1 },
  { name: 'Gurpurab',       date: '2025-11-05', demandMultiplier: 1.9 },
  { name: 'Christmas',      date: '2025-12-25', demandMultiplier: 1.3 }
];

// ============ CORE LOGIC HELPERS ============

function getCurrentPassengers(route, hour = new Date().getHours()) {
  const key = `${route.id}-${hour}`;
  if (passengerOverrides[key] !== undefined) return passengerOverrides[key];

  const isPeak = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);
  let base = isPeak ? route.loadData.peak : route.loadData.offPeak;
  const variation = 0.9 + ((hour * 13) % 7) * 0.03;
  let passengers = Math.round(base * variation);

  // IDEA 3: If an incident is active on THIS route, reduce its load
  if (incidents[route.id]) {
    const inc = incidents[route.id];
    if (inc.severity === 'complete') passengers = Math.round(passengers * 0.1);
    else passengers = Math.round(passengers * 0.5);
  }

  // IDEA 3: If an alternate route for an incident-blocked route, boost demand
  const incidentRoutes = Object.keys(incidents);
  for (const blockedId of incidentRoutes) {
    const inc = incidents[blockedId];
    if (inc.alternateRoutes && inc.alternateRoutes.includes(route.id)) {
      passengers = Math.round(passengers * 1.5);
      break;
    }
  }

  return passengers;
}

function getActiveBuses(route, hour) {
  const key = `${route.id}-${hour}`;
  const extra = dispatches[key] || 0;
  const isPeak = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);
  const baseBuses = isPeak ? 2 : 1;
  return baseBuses + extra;
}

function generateSchedule(route) {
  const schedule = [];
  for (let hour = 5; hour <= 23; hour++) {
    const timeStr = `${hour.toString().padStart(2, '0')}:00`;
    const passengers = getCurrentPassengers(route, hour);
    const activeBuses = getActiveBuses(route, hour);
    const totalCapacity = activeBuses * 52;
    const load = Math.min(100, Math.round((passengers / totalCapacity) * 100));

    let frequency;
    if (activeBuses >= 6) frequency = '10 min';
    else if (activeBuses === 5) frequency = '12 min';
    else if (activeBuses === 4) frequency = '15 min';
    else if (activeBuses === 3) frequency = '20 min';
    else if (activeBuses === 2) frequency = '30 min';
    else frequency = '60 min';

    let action;
    if (load > 85) action = 'DEPLOY_EXTRA';
    else if (load > 70) action = 'MONITOR';
    else if (load < 30) action = 'REDUCE';
    else action = 'OPTIMAL';

    schedule.push({ time: timeStr, passengers, frequency, activeBuses, load, action });
  }
  return schedule;
}

// ============ STANDARD API ENDPOINTS ============

app.get('/api/search', (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ error: 'Please enter both source and destination' });

  const fromLower = from.toLowerCase().trim();
  const toLower   = to.toLowerCase().trim();

  const matches = allRoutesData.filter(route => {
    const fromMatch = route.from.toLowerCase().includes(fromLower) || route.to.toLowerCase().includes(fromLower) || route.via.some(v => v.toLowerCase().includes(fromLower));
    const toMatch   = route.to.toLowerCase().includes(toLower) || route.from.toLowerCase().includes(toLower) || route.via.some(v => v.toLowerCase().includes(toLower));
    return fromMatch && toMatch;
  });

  const hour = new Date().getHours();
  const results = matches.map(route => {
    const passengers    = getCurrentPassengers(route, hour);
    const activeBuses   = getActiveBuses(route, hour);
    const loadPercentage = Math.min(100, Math.round((passengers / (activeBuses * 52)) * 100));
    let frequency;
    if (activeBuses >= 6) frequency = 'Every 10 min';
    else if (activeBuses === 5) frequency = 'Every 12 min';
    else if (activeBuses === 4) frequency = 'Every 15 min';
    else if (activeBuses === 3) frequency = 'Every 20 min';
    else if (activeBuses === 2) frequency = 'Every 30 min';
    else frequency = 'Every 60 min';
    return { ...route, currentPassengers: passengers, activeBuses, loadPercentage, frequency };
  });

  res.json({ success: true, from, to, total: results.length, routes: results });
});

app.get('/api/route/:id', (req, res) => {
  const route = allRoutesData.find(r => r.id === req.params.id);
  if (!route) return res.status(404).json({ error: 'Route not found' });

  const schedule = generateSchedule(route);
  const hour = new Date().getHours();
  const passengers    = getCurrentPassengers(route, hour);
  const activeBuses   = getActiveBuses(route, hour);
  const loadPercentage = Math.min(100, Math.round((passengers / (activeBuses * 52)) * 100));

  res.json({ route: { ...route, currentPassengers: passengers, activeBuses, loadPercentage }, schedule, currentPassengers: passengers });
});

app.get('/api/routes', (req, res) => {
  const hour = new Date().getHours();
  res.json({
    total: allRoutesData.length,
    routes: allRoutesData.map(route => {
      const passengers    = getCurrentPassengers(route, hour);
      const activeBuses   = getActiveBuses(route, hour);
      const loadPercentage = Math.min(100, Math.round((passengers / (activeBuses * 52)) * 100));
      let frequency;
      if (activeBuses >= 6) frequency = 'Every 10 min';
      else if (activeBuses === 5) frequency = 'Every 12 min';
      else if (activeBuses === 4) frequency = 'Every 15 min';
      else if (activeBuses === 3) frequency = 'Every 20 min';
      else if (activeBuses === 2) frequency = 'Every 30 min';
      else frequency = 'Every 60 min';
      return { ...route, currentPassengers: passengers, activeBuses, loadPercentage, frequency };
    })
  });
});

app.get('/api/states', (req, res) => {
  res.json({
    states: [
      { id: 'punjab',   name: 'Punjab',   count: allRoutesData.filter(r => r.id.startsWith('PB')).length, color: '#4f46e5' },
      { id: 'haryana',  name: 'Haryana',  count: allRoutesData.filter(r => r.id.startsWith('HR')).length, color: '#06b6d4' },
      { id: 'himachal', name: 'Himachal', count: allRoutesData.filter(r => r.id.startsWith('HP')).length, color: '#ec4899' }
    ]
  });
});

app.get('/api/popular', (req, res) => {
  res.json({ popular: [
    { from: 'Chandigarh', to: 'Shimla',    searches: 1250 },
    { from: 'Chandigarh', to: 'Delhi',     searches: 1500 },
    { from: 'Amritsar',   to: 'Jalandhar', searches: 980  },
    { from: 'Chandigarh', to: 'Manali',    searches: 850  },
    { from: 'Chandigarh', to: 'Panchkula', searches: 2000 },
    { from: 'Chandigarh', to: 'Baddi',     searches: 1100 }
  ]});
});

app.get('/api/cities', (req, res) => {
  const cities = ['Chandigarh','Panchkula','Amritsar','Jalandhar','Ludhiana','Patiala','Bathinda','Shimla','Manali','Dharamshala','Solan','Mandi','Kullu','Una','Baddi','Delhi','Gurgaon','Faridabad','Ambala','Panipat','Karnal','Rohtak'];
  res.json({ cities: cities.sort() });
});

app.get('/api/dashboard', (req, res) => {
  const hour = new Date().getHours();
  const criticalRoutes = allRoutesData.filter(route => {
    const p = getCurrentPassengers(route, hour);
    const b = getActiveBuses(route, hour);
    return Math.round((p / (b * 52)) * 100) > 75;
  }).length;

  let totalPassengers = 0, totalBuses = 0;
  allRoutesData.forEach(route => {
    totalPassengers += getCurrentPassengers(route, hour);
    totalBuses += getActiveBuses(route, hour);
  });
  const isPeak = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);

  res.json({ totalRoutes: allRoutesData.length, activeBuses: totalBuses, criticalRoutes, totalPassengers, timePeriod: isPeak ? 'Peak Hours' : 'Normal Hours', lastUpdate: new Date().toISOString(), activeIncidents: Object.keys(incidents).length });
});

// ============ GOVERNMENT PORTAL ENDPOINTS ============

// Existing recommendations endpoint
app.get('/api/gov/recommendations', (req, res) => {
  const recommendations = [];
  allRoutesData.forEach(route => {
    const schedule = generateSchedule(route);
    schedule.filter(slot => slot.load > 70).forEach(slot => {
      const hourVal = parseInt(slot.time.split(':')[0]);
      const targetBuses = Math.ceil(slot.passengers / 36.4);
      const recommendedExtra = Math.max(1, targetBuses - slot.activeBuses);
      recommendations.push({
        routeId: route.id, routeName: route.name, time: slot.time, hour: hourVal,
        passengers: slot.passengers, currentBuses: slot.activeBuses, currentLoad: slot.load,
        recommendedExtra, urgency: slot.load > 85 ? 'CRITICAL' : 'HIGH', depot: route.depot
      });
    });
  });
  res.json({ success: true, recommendations: recommendations.sort((a, b) => b.currentLoad - a.currentLoad) });
});

// ============ IDEA 1: BUS REALLOCATION ENGINE ============
app.get('/api/gov/reallocations', (req, res) => {
  const reallocationOrders = [];
  const HOURS = Array.from({ length: 19 }, (_, i) => i + 5); // 5am–11pm

  HOURS.forEach(hour => {
    const hourStr = `${hour.toString().padStart(2, '0')}:00`;

    // Routes that desperately need extra buses at this hour
    const demandRoutes = allRoutesData
      .map(route => {
        const schedule = generateSchedule(route);
        const slot = schedule.find(s => parseInt(s.time) === hour);
        return { route, slot };
      })
      .filter(({ slot }) => slot && slot.action === 'DEPLOY_EXTRA');

    // Routes that have spare capacity at this hour (can donate buses)
    const supplyRoutes = allRoutesData
      .map(route => {
        const schedule = generateSchedule(route);
        const slot = schedule.find(s => parseInt(s.time) === hour);
        return { route, slot };
      })
      .filter(({ slot }) => slot && slot.action === 'REDUCE' && slot.activeBuses > (allRoutesData.find(r => r.id) || {}).minBuses);

    // Match demand+supply pairs that share the same depot
    demandRoutes.forEach(({ route: demRoute, slot: demSlot }) => {
      supplyRoutes.forEach(({ route: supRoute, slot: supSlot }) => {
        if (demRoute.depot === supRoute.depot && demRoute.id !== supRoute.id) {
          const busesToMove = Math.min(supSlot.activeBuses - 1, Math.ceil(demSlot.passengers / 36.4) - demSlot.activeBuses);
          if (busesToMove <= 0) return;

          // Calculate fuel & cost savings (avg ₹3500 per idle bus trip)
          const fuelSavedPerDay = busesToMove * 3500;

          reallocationOrders.push({
            hour: hourStr,
            hourInt: hour,
            depot: demRoute.depot,
            from: { id: supRoute.id, name: supRoute.name, passengers: supSlot.passengers, load: supSlot.load, buses: supSlot.activeBuses },
            to:   { id: demRoute.id, name: demRoute.name, passengers: demSlot.passengers, load: demSlot.load, buses: demSlot.activeBuses },
            busesToRedeploy: busesToMove,
            estimatedFuelSaved: fuelSavedPerDay,
            priority: demSlot.load > 90 ? 'CRITICAL' : 'HIGH'
          });
        }
      });
    });
  });

  res.json({ success: true, reallocationOrders, totalOrders: reallocationOrders.length });
});

// ============ IDEA 2: ROUTE PROFITABILITY & SUBSIDY DASHBOARD ============
app.get('/api/gov/profitability', (req, res) => {
  const hour = new Date().getHours();

  const routes = allRoutesData.map(route => {
    const passengers = getCurrentPassengers(route, hour);
    // Estimate daily passengers (peak * 2 hours + offPeak * 14 hours)
    const dailyPax = route.loadData.peak * 2 + route.loadData.offPeak * 14;
    const pnl = route.dailyRevenue - route.dailyCost;
    const subsidyPerPax = pnl < 0 ? Math.abs(Math.round(pnl / Math.max(dailyPax, 1))) : 0;
    const profitPerKm = route.dailyRevenue > 0
      ? Math.round((pnl / parseFloat(route.distance)) * 10) / 10
      : 0;

    return {
      id: route.id,
      name: route.name,
      operator: route.operator,
      routeType: route.routeType,
      minBuses: route.minBuses,
      depot: route.depot,
      dailyRevenue: route.dailyRevenue,
      dailyCost: route.dailyCost,
      pnl,
      subsidyPerPax,
      profitPerKm,
      dailyPax,
      currentLoad: Math.min(100, Math.round((passengers / (getActiveBuses(route, hour) * 52)) * 100)),
      recommendation: route.routeType === 'commercial'
        ? (pnl < 0 ? 'REVIEW: Loss-making commercial route. Consider premium pricing or route merger.' : 'PROFITABLE: Maintain or expand frequency.')
        : (pnl < 0 ? `SUBSIDIZE: Social obligation route. ₹${subsidyPerPax}/pax govt subsidy justified.` : 'EFFICIENT: Social route breaking even.')
    };
  });

  const commercialRoutes = routes.filter(r => r.routeType === 'commercial');
  const socialRoutes = routes.filter(r => r.routeType === 'social');
  const totalDailySubsidy = socialRoutes.reduce((s, r) => s + Math.max(0, -r.pnl), 0);
  const totalDailyProfit  = commercialRoutes.reduce((s, r) => s + Math.max(0, r.pnl), 0);

  res.json({ success: true, routes, commercialRoutes, socialRoutes, totalDailySubsidy, totalDailyProfit, annualSubsidy: totalDailySubsidy * 365 });
});

// ============ IDEA 3: INCIDENT MODE OVERRIDE ============
app.get('/api/gov/incidents', (req, res) => {
  const activeIncidents = Object.entries(incidents).map(([routeId, inc]) => {
    const route = allRoutesData.find(r => r.id === routeId);
    return { routeId, routeName: route ? route.name : routeId, ...inc };
  });
  res.json({ success: true, incidents: activeIncidents });
});

app.post('/api/gov/incident', (req, res) => {
  const { routeId, severity, durationHours, alternateRoutes, message } = req.body;
  if (!routeId || !severity) return res.status(400).json({ error: 'routeId and severity are required' });

  const route = allRoutesData.find(r => r.id === routeId);
  if (!route) return res.status(404).json({ error: 'Route not found' });

  const activatedAt = new Date();
  const affectedUntil = new Date(activatedAt.getTime() + (durationHours || 6) * 3600000);

  incidents[routeId] = {
    severity: severity || 'reduced',
    durationHours: durationHours || 6,
    activatedAt: activatedAt.toISOString(),
    affectedUntil: affectedUntil.toISOString(),
    alternateRoutes: alternateRoutes || [],
    message: message || `Incident active on ${route.name}. Severity: ${severity}.`
  };

  res.json({
    success: true,
    message: `🚨 INCIDENT ACTIVE: ${route.name} marked as ${severity}. ${alternateRoutes && alternateRoutes.length > 0 ? `Demand boosted on alternate routes: ${alternateRoutes.join(', ')}.` : ''}`,
    incident: incidents[routeId]
  });
});

app.delete('/api/gov/incident/:routeId', (req, res) => {
  const { routeId } = req.params;
  if (!incidents[routeId]) return res.status(404).json({ error: 'No active incident for this route' });
  delete incidents[routeId];
  res.json({ success: true, message: `Incident cleared for route ${routeId}. Normal operations resumed.` });
});

// ============ IDEA 4: DRIVER & CREW UTILIZATION TRACKER ============
app.get('/api/gov/crew', (req, res) => {
  const hour = new Date().getHours();

  const depotAnalysis = Object.entries(crewData).map(([depotName, crew]) => {
    // Count how many buses are needed from this depot right now
    const depotRoutes = allRoutesData.filter(r => r.depot === depotName);
    let busesNeeded = 0;
    depotRoutes.forEach(route => { busesNeeded += getActiveBuses(route, hour); });

    const availableDrivers = crew.drivers - crew.onLeave;
    const canCover = availableDrivers + crew.overtime;
    const shortfall = Math.max(0, busesNeeded - canCover);
    const otCost = Math.min(crew.overtime, busesNeeded - availableDrivers) * 2000; // ₹2000/driver OT

    return {
      depot: depotName,
      drivers: crew.drivers,
      conductors: crew.conductors,
      onLeave: crew.onLeave,
      overtime: crew.overtime,
      availableDrivers,
      busesNeeded,
      canCover,
      shortfall,
      overtimeCost: otCost,
      status: shortfall > 0 ? 'UNDERSTAFFED' : busesNeeded <= availableDrivers ? 'OPTIMAL' : 'OVERTIME_REQUIRED',
      routes: depotRoutes.map(r => r.id)
    };
  });

  res.json({ success: true, depotAnalysis, currentHour: hour });
});

app.post('/api/gov/crew/update', (req, res) => {
  const { depot, drivers, conductors, onLeave, overtime } = req.body;
  if (!depot || !crewData[depot]) return res.status(404).json({ error: 'Depot not found' });
  if (drivers !== undefined) crewData[depot].drivers = parseInt(drivers);
  if (conductors !== undefined) crewData[depot].conductors = parseInt(conductors);
  if (onLeave !== undefined) crewData[depot].onLeave = parseInt(onLeave);
  if (overtime !== undefined) crewData[depot].overtime = parseInt(overtime);
  res.json({ success: true, message: `Crew data updated for ${depot}`, crew: crewData[depot] });
});

// ============ IDEA 5: HOLIDAY HEATMAP CALENDAR ============
app.get('/api/gov/heatmap', (req, res) => {
  const today = new Date();
  const calendar = [];

  for (let i = 0; i < 30; i++) {
    const day = new Date(today);
    day.setDate(today.getDate() + i);
    const dateStr = day.toISOString().split('T')[0];
    const dayOfWeek = day.getDay(); // 0=Sun, 6=Sat

    // Base demand index (0-100) — weekends are naturally higher
    let demandIndex = 40;
    if (dayOfWeek === 0 || dayOfWeek === 6) demandIndex = 58; // Weekend
    if (dayOfWeek === 1 || dayOfWeek === 5) demandIndex = 50; // Mon/Fri

    // Check if any holiday falls on this day
    const holiday = holidays.find(h => h.date === dateStr);
    if (holiday) demandIndex = Math.min(100, Math.round(demandIndex * holiday.demandMultiplier));

    // Calculate recommended extra buses
    const extraBusesNeeded = demandIndex > 70 ? Math.ceil((demandIndex - 70) / 10) * 2 : 0;
    const estimatedPax = Math.round((demandIndex / 100) * allRoutesData.reduce((s, r) => s + r.loadData.peak, 0));

    let alert = 'NORMAL';
    let color = 'green';
    if (demandIndex > 70) { alert = 'HIGH'; color = 'red'; }
    else if (demandIndex >= 40) { alert = 'MODERATE'; color = 'yellow'; }

    calendar.push({
      date: dateStr,
      dayName: day.toLocaleDateString('en-IN', { weekday: 'short' }),
      displayDate: day.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      demandIndex,
      alert,
      color,
      holiday: holiday ? holiday.name : null,
      holidayMultiplier: holiday ? holiday.demandMultiplier : null,
      extraBusesNeeded,
      estimatedPax,
      recommendation: demandIndex > 70
        ? `🔴 Pre-authorize ${extraBusesNeeded} extra buses. Block driver leave.`
        : demandIndex >= 40
        ? `🟡 Normal operations. Monitor peak hours.`
        : `🟢 Low demand. Allow driver leave. Reduce frequency.`
    });
  }

  res.json({ success: true, calendar, totalHighDemandDays: calendar.filter(d => d.alert === 'HIGH').length });
});

// Existing dispatch, override, reset endpoints
app.post('/api/gov/dispatch', (req, res) => {
  const { routeId, hour, extraBuses } = req.body;
  if (!routeId || hour === undefined || extraBuses === undefined) return res.status(400).json({ error: 'Missing routeId, hour, or extraBuses parameters' });
  const route = allRoutesData.find(r => r.id === routeId);
  if (!route) return res.status(404).json({ error: 'Route not found' });

  const hrInt = parseInt(hour);
  const key = `${routeId}-${hrInt}`;
  dispatches[key] = (dispatches[key] || 0) + parseInt(extraBuses);
  const passengers    = getCurrentPassengers(route, hrInt);
  const newActiveBuses = getActiveBuses(route, hrInt);
  const newLoad = Math.min(100, Math.round((passengers / (newActiveBuses * 52)) * 100));

  res.json({ success: true, message: `Successfully dispatched ${extraBuses} extra bus(es) to ${route.name} at ${hrInt.toString().padStart(2, '0')}:00.`, routeId, hour: hrInt, newActiveBuses, newLoad });
});

app.post('/api/gov/override', (req, res) => {
  const { routeId, hour, passengerCount } = req.body;
  if (!routeId || hour === undefined || passengerCount === undefined) return res.status(400).json({ error: 'Missing routeId, hour, or passengerCount parameters' });
  const route = allRoutesData.find(r => r.id === routeId);
  if (!route) return res.status(404).json({ error: 'Route not found' });

  const hrInt = parseInt(hour);
  const key = `${routeId}-${hrInt}`;
  passengerOverrides[key] = parseInt(passengerCount);
  const newPassengers  = getCurrentPassengers(route, hrInt);
  const activeBuses    = getActiveBuses(route, hrInt);
  const newLoad = Math.min(100, Math.round((newPassengers / (activeBuses * 52)) * 100));

  res.json({ success: true, message: `Successfully simulated ${passengerCount} passengers for ${route.name} at ${hrInt.toString().padStart(2, '0')}:00.`, routeId, hour: hrInt, newPassengers, newLoad });
});

app.post('/api/gov/reset', (req, res) => {
  dispatches        = {};
  passengerOverrides = {};
  incidents          = {};
  res.json({ success: true, message: 'All dispatches, overrides, and incidents have been reset.' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'running', routes: allRoutesData.length, activeIncidents: Object.keys(incidents).length, timestamp: new Date().toISOString() });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════════════════════════╗
  ║     🚍 SMART BUS SCHEDULER - BACKEND RUNNING (v2.0)             ║
  ╠══════════════════════════════════════════════════════════════════╣
  ║  📍 Total Routes : ${allRoutesData.length} (Commercial: ${allRoutesData.filter(r=>r.routeType==='commercial').length}, Social: ${allRoutesData.filter(r=>r.routeType==='social').length})           ║
  ║  🏢 Depots       : ${Object.keys(crewData).length}                                          ║
  ║  🔗 Backend URL  : http://localhost:${PORT}                             ║
  ║  ✅ New Engines  : Reallocation • Profitability • Incidents      ║
  ║                    Crew Tracker • Holiday Heatmap               ║
  ╚══════════════════════════════════════════════════════════════════╝
  `);
});