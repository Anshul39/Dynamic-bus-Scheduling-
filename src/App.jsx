import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [allRoutes, setAllRoutes] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [routeSchedule, setRouteSchedule] = useState(null);
  const [popularRoutes, setPopularRoutes] = useState([]);
  const [cities, setCities] = useState([]);
  const [filteredFromCities, setFilteredFromCities] = useState([]);
  const [filteredToCities, setFilteredToCities] = useState([]);
  const [error, setError] = useState('');

  // Government Portal states
  const [govLoggedIn, setGovLoggedIn] = useState(false);
  const [govUsername, setGovUsername] = useState('admin');
  const [govPassword, setGovPassword] = useState('admin');
  const [govLoginError, setGovLoginError] = useState('');
  const [govRecommendations, setGovRecommendations] = useState([]);
  const [govActiveTab, setGovActiveTab] = useState('map'); // map, recommendations, manual
  const [govSelectedRouteId, setGovSelectedRouteId] = useState('');
  const [govSimulateHour, setGovSimulateHour] = useState(8);
  const [govSimulatePassengers, setGovSimulatePassengers] = useState(90);
  const [govDispatchHour, setGovDispatchHour] = useState(8);
  const [govDispatchExtraBuses, setGovDispatchExtraBuses] = useState(1);
  const [toastMessage, setToastMessage] = useState('');
  const [govSearchQuery, setGovSearchQuery] = useState('');
  
  // Load data on startup
  useEffect(() => {
    fetchDashboard();
    fetchPopularRoutes();
    fetchAllRoutes();
    fetchCities();
    fetchGovRecommendations();
  }, []);

  // Set up auto-refresh every 10 seconds for real-time dashboard data syncing
  useEffect(() => {
    const timer = setInterval(() => {
      fetchDashboard();
      fetchAllRoutes();
      fetchGovRecommendations();
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 5000);
  };

  const fetchDashboard = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/dashboard');
      setDashboard(res.data);
    } catch (err) {
      console.error('Dashboard error:', err);
    }
  };

  const fetchPopularRoutes = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/popular');
      setPopularRoutes(res.data.popular);
    } catch (err) {
      console.error('Popular routes error:', err);
    }
  };

  const fetchAllRoutes = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/routes');
      setAllRoutes(res.data.routes);
    } catch (err) {
      console.error('Routes error:', err);
    }
  };

  const fetchCities = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/cities');
      setCities(res.data.cities);
    } catch (err) {
      console.error('Cities error:', err);
    }
  };

  const fetchGovRecommendations = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/gov/recommendations');
      setGovRecommendations(res.data.recommendations || []);
    } catch (err) {
      console.error('Recommendations error:', err);
    }
  };

  const handleFromChange = (e) => {
    const value = e.target.value;
    setFrom(value);
    if (value.length > 0) {
      const filtered = cities.filter(city => 
        city.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setFilteredFromCities(filtered);
    } else {
      setFilteredFromCities([]);
    }
  };

  const handleToChange = (e) => {
    const value = e.target.value;
    setTo(value);
    if (value.length > 0) {
      const filtered = cities.filter(city => 
        city.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setFilteredToCities(filtered);
    } else {
      setFilteredToCities([]);
    }
  };

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!from.trim() || !to.trim()) {
      setError('Please enter both source and destination');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await axios.get('http://localhost:5000/api/search', {
        params: { from, to }
      });
      setResults(res.data);
      setCurrentPage('search');
    } catch (err) {
      setError('Error searching routes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRouteClick = async (routeId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/route/${routeId}`);
      setRouteSchedule(res.data);
      setSelectedRoute(routeId);
      setCurrentPage('schedule');
      window.scrollTo(0, 0);
    } catch (err) {
      alert('Error loading route details');
    }
  };

  // Government action: dispatch a bus
  const handleGovDispatch = async (routeId, hour, extraBusesCount) => {
    try {
      const res = await axios.post('http://localhost:5000/api/gov/dispatch', {
        routeId,
        hour: parseInt(hour),
        extraBuses: parseInt(extraBusesCount)
      });
      if (res.data.success) {
        showToast(res.data.message);
        fetchGovRecommendations();
        fetchDashboard();
        fetchAllRoutes();
        if (selectedRoute === routeId && currentPage === 'schedule') {
          handleRouteClick(routeId);
        }
      }
    } catch (err) {
      showToast('Error dispatching extra buses. Try again.');
    }
  };

  // Government action: simulation passenger count override
  const handleGovOverride = async (e) => {
    e.preventDefault();
    if (!govSelectedRouteId) {
      showToast('Please select a route to simulate');
      return;
    }
    try {
      const res = await axios.post('http://localhost:5000/api/gov/override', {
        routeId: govSelectedRouteId,
        hour: parseInt(govSimulateHour),
        passengerCount: parseInt(govSimulatePassengers)
      });
      if (res.data.success) {
        showToast(res.data.message);
        fetchGovRecommendations();
        fetchDashboard();
        fetchAllRoutes();
      }
    } catch (err) {
      showToast('Error updating passenger simulation.');
    }
  };

  // Government action: reset overrides
  const handleGovReset = async () => {
    if (!window.confirm('Are you sure you want to reset all temporary dispatches and passenger count simulations?')) return;
    try {
      const res = await axios.post('http://localhost:5000/api/gov/reset');
      showToast(res.data.message);
      fetchGovRecommendations();
      fetchDashboard();
      fetchAllRoutes();
    } catch (err) {
      showToast('Error resetting system settings.');
    }
  };

  const handleGovLogin = (e) => {
    e.preventDefault();
    if (govUsername === 'admin' && govPassword === 'admin') {
      setGovLoggedIn(true);
      setGovLoginError('');
      showToast('Welcome, Administrator. Government Scheduling Console is ready.');
    } else {
      setGovLoginError('Invalid Administrator credentials.');
    }
  };

  const getLoadColor = (load) => {
    if (load > 80) return '#ef4444'; // Red
    if (load > 60) return '#f97316'; // Orange
    if (load > 40) return '#eab308'; // Yellow
    return '#22c55e'; // Green
  };

  const getLoadBgClass = (load) => {
    if (load > 80) return 'bg-red-500/10 border-red-500/30 text-red-400';
    if (load > 60) return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
    if (load > 40) return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
    return 'bg-green-500/10 border-green-500/30 text-green-400';
  };

  const getLoadText = (load) => {
    if (load > 80) return 'Critical Overload';
    if (load > 60) return 'Heavy Occupancy';
    if (load > 40) return 'Moderate Crowding';
    if (load > 20) return 'Normal Load';
    return 'Low Crowding';
  };

  // SVG Coordinates for Northern Indian Cities (Punjab, Haryana, Himachal Pradesh)
  const mapCities = [
    { name: 'Amritsar', x: 80, y: 130, state: 'Punjab' },
    { name: 'Jalandhar', x: 150, y: 160, state: 'Punjab' },
    { name: 'Ludhiana', x: 220, y: 200, state: 'Punjab' },
    { name: 'Patiala', x: 300, y: 260, state: 'Punjab' },
    { name: 'Bathinda', x: 160, y: 280, state: 'Punjab' },
    { name: 'Chandigarh', x: 360, y: 210, state: 'Joint' },
    { name: 'Panchkula', x: 380, y: 215, state: 'Haryana' },
    { name: 'Solan', x: 380, y: 180, state: 'Himachal' },
    { name: 'Shimla', x: 390, y: 150, state: 'Himachal' },
    { name: 'Una', x: 230, y: 110, state: 'Himachal' },
    { name: 'Dharamshala', x: 220, y: 50, state: 'Himachal' },
    { name: 'Manali', x: 380, y: 40, state: 'Himachal' },
    { name: 'Delhi', x: 430, y: 400, state: 'Delhi' },
    { name: 'Gurgaon', x: 400, y: 425, state: 'Haryana' },
    { name: 'Faridabad', x: 450, y: 425, state: 'Haryana' },
    { name: 'Ambala', x: 380, y: 250, state: 'Haryana' },
    { name: 'Panipat', x: 410, y: 320, state: 'Haryana' },
    { name: 'Sonipat', x: 420, y: 360, state: 'Haryana' },
    { name: 'Baddi', x: 350, y: 195, state: 'Himachal' },
    { name: 'Mandi', x: 310, y: 100, state: 'Himachal' },
    { name: 'Kullu', x: 360, y: 80, state: 'Himachal' },
  ];

  // Helper to find city coordinates by name
  const getCityCoords = (cityName) => {
    const city = mapCities.find(c => cityName.toLowerCase().includes(c.name.toLowerCase()));
    return city ? { x: city.x, y: city.y } : { x: 300, y: 200 };
  };

  // Custom function to find the absolute best hour to travel for a route (based on lowest load)
  const getBestTravelHour = (scheduleList) => {
    if (!scheduleList || scheduleList.length === 0) return null;
    
    // Filter standard travel times between 9am and 8pm
    const daylightHours = scheduleList.filter(s => {
      const hour = parseInt(s.time.split(':')[0]);
      return hour >= 9 && hour <= 20;
    });

    const targetList = daylightHours.length > 0 ? daylightHours : scheduleList;
    const sorted = [...targetList].sort((a, b) => a.load - b.load);
    return sorted[0];
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-primary-500/30 text-slate-100 px-5 py-4 rounded-xl shadow-2xl flex items-center gap-3 frosted-glass animate-fade-in max-w-sm">
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
          </span>
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Modern Frosted Sticky Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 border-b border-slate-800/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('home')}>
            <div className="bg-primary-500/10 text-primary-400 p-2 rounded-xl border border-primary-500/20 shadow-inner">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path>
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-100 tracking-tight flex items-center gap-2">
                Smart Scheduler <span className="bg-primary-500/20 text-primary-300 text-xxs font-semibold px-2 py-0.5 rounded-full border border-primary-500/30 uppercase tracking-widest">Gov Link</span>
              </h1>
              <p className="text-xxs text-slate-400 font-medium">Real-time Passenger Easing</p>
            </div>
          </div>

          {/* Nav Menu */}
          <nav className="hidden md:flex items-center gap-1">
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${currentPage === 'home' ? 'bg-slate-800/80 text-primary-400 border border-slate-700/50' : 'text-slate-300 hover:bg-slate-900/60 hover:text-slate-100'}`}
              onClick={() => setCurrentPage('home')}
            >
              Home
            </button>
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${(currentPage === 'search' || currentPage === 'results') ? 'bg-slate-800/80 text-primary-400 border border-slate-700/50' : 'text-slate-300 hover:bg-slate-900/60 hover:text-slate-100'}`}
              onClick={() => { setCurrentPage('search'); setResults(null); }}
            >
              Trip Planner
            </button>
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${currentPage === 'routes' ? 'bg-slate-800/80 text-primary-400 border border-slate-700/50' : 'text-slate-300 hover:bg-slate-900/60 hover:text-slate-100'}`}
              onClick={() => setCurrentPage('routes')}
            >
              Routes
            </button>
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${currentPage === 'dashboard' ? 'bg-slate-800/80 text-primary-400 border border-slate-700/50' : 'text-slate-300 hover:bg-slate-900/60 hover:text-slate-100'}`}
              onClick={() => setCurrentPage('dashboard')}
            >
              State Feed
            </button>
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${currentPage === 'contact' ? 'bg-slate-800/80 text-primary-400 border border-slate-700/50' : 'text-slate-300 hover:bg-slate-900/60 hover:text-slate-100'}`}
              onClick={() => setCurrentPage('contact')}
            >
              Contact
            </button>
          </nav>

          {/* Quick Govt Dashboard shortcut / Live Stats badge */}
          <div className="flex items-center gap-3">
            {dashboard && (
              <div className="hidden sm:flex items-center gap-2 bg-slate-900/60 border border-slate-800 px-3 py-1.5 rounded-xl">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs text-slate-300 font-semibold">{dashboard.activeBuses} Buses Active</span>
              </div>
            )}

            <button 
              onClick={() => {
                setCurrentPage('government');
                window.scrollTo(0, 0);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${currentPage === 'government' ? 'bg-primary-500 text-white border-primary-400 shadow-lg' : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 hover:bg-slate-800/40'}`}
            >
              💼 Gov Portal
            </button>
          </div>
        </div>
      </header>

      {/* Navigation for Mobile Devices */}
      <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 py-2 flex items-center justify-around text-xs text-slate-400">
        <button className={currentPage === 'home' ? 'text-primary-400 font-semibold' : ''} onClick={() => setCurrentPage('home')}>Home</button>
        <button className={currentPage === 'search' ? 'text-primary-400 font-semibold' : ''} onClick={() => { setCurrentPage('search'); setResults(null); }}>Plan</button>
        <button className={currentPage === 'routes' ? 'text-primary-400 font-semibold' : ''} onClick={() => setCurrentPage('routes')}>Routes</button>
        <button className={currentPage === 'dashboard' ? 'text-primary-400 font-semibold' : ''} onClick={() => setCurrentPage('dashboard')}>State Feed</button>
        <button className={currentPage === 'contact' ? 'text-primary-400 font-semibold' : ''} onClick={() => setCurrentPage('contact')}>Contact</button>
      </div>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        
        {/* ============ HOME PAGE ============ */}
        {currentPage === 'home' && (
          <div className="space-y-12">
            
            {/* Elegant Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-primary-900/20 px-8 py-14 sm:px-12 sm:py-20 shadow-2xl">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30"></div>
              
              <div className="relative max-w-3xl space-y-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-500/10 border border-primary-500/20 text-primary-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                  Dynamic Dispatch Optimization
                </span>
                
                <h2 className="text-4xl sm:text-5xl font-black text-slate-100 tracking-tight leading-tight">
                  State-Wide Intelligent <br className="hidden sm:inline" />
                  <span className="bg-gradient-to-r from-primary-400 to-indigo-300 bg-clip-text text-transparent">Bus Dispatch & Schedule</span> Control
                </h2>
                
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl font-light">
                  A high-capacity dashboard system bridging common passengers and regional transport officials. Real-time passenger occupancy estimations, peak hour adjustments, and dynamic fleet dispatch ease overcrowding on Punjab, Haryana, and Himachal routes.
                </p>
                
                <div className="pt-4 flex flex-wrap gap-4">
                  <button 
                    className="px-6 py-3 rounded-xl bg-primary-500 hover:bg-primary-600 border border-primary-400 text-sm font-bold text-white shadow-lg shadow-primary-500/15 hover:shadow-primary-500/35 transition-all transform hover:-translate-y-0.5"
                    onClick={() => setCurrentPage('search')}
                  >
                    📍 Plan Your Trip
                  </button>
                  <button 
                    className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-sm font-bold text-slate-200 transition-all transform hover:-translate-y-0.5"
                    onClick={() => setCurrentPage('routes')}
                  >
                    Browse Active Routes
                  </button>
                  <button 
                    className="px-6 py-3 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-indigo-900/40 text-sm font-bold text-primary-300 hover:text-slate-100 transition-all transform hover:-translate-y-0.5"
                    onClick={() => {
                      setCurrentPage('government');
                      window.scrollTo(0, 0);
                    }}
                  >
                    💼 Admin Dispatch Control
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Live Overview Statistics Panel */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 text-2xl border border-indigo-500/20">🚍</div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Routes</p>
                  <h4 className="text-2xl font-bold text-slate-100">{dashboard?.totalRoutes || 0}</h4>
                </div>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 text-2xl border border-cyan-500/20">⚡</div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Active Fleet</p>
                  <h4 className="text-2xl font-bold text-slate-100">{dashboard?.activeBuses || 0}</h4>
                </div>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                <div className="p-3 rounded-xl bg-pink-500/10 text-pink-400 text-2xl border border-pink-500/20">👥</div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Daily Commuters</p>
                  <h4 className="text-2xl font-bold text-slate-100">{dashboard?.totalPassengers?.toLocaleString() || 0}</h4>
                </div>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                <div className="p-3 rounded-xl bg-red-500/10 text-red-400 text-2xl border border-red-500/20">🚨</div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Stress Routes</p>
                  <h4 className="text-2xl font-bold text-slate-100">{dashboard?.criticalRoutes || 0}</h4>
                </div>
              </div>
            </div>

            {/* Quick Trip Planner Link Panel */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-100 tracking-tight">Popular Student & Commuter Paths</h3>
                  <p className="text-sm text-slate-400 font-light">Select any route below to instantly query timetables and occupancy</p>
                </div>
                <button className="text-xs font-bold text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-all" onClick={() => setCurrentPage('routes')}>
                  Show All Active Routes →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {popularRoutes.slice(0, 6).map((route, idx) => (
                  <div 
                    key={idx} 
                    className="group bg-slate-900/20 hover:bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-lg hover:shadow-slate-950/50"
                    onClick={() => {
                      setFrom(route.from);
                      setTo(route.to);
                      setCurrentPage('search');
                      setTimeout(() => {
                        handleSearch({ preventDefault: () => {} });
                      }, 100);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-200 group-hover:text-slate-100 flex items-center gap-2">
                        📍 {route.from} <span className="text-xs font-medium text-slate-500">→</span> {route.to}
                      </span>
                      <span className="text-xxs font-semibold bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full group-hover:bg-primary-500/10 group-hover:text-primary-400 border border-slate-800 transition-all">
                        {route.searches} Hits
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Feature Cards Section */}
            <div className="space-y-6">
              <h3 className="text-xl font-extrabold text-slate-100 tracking-tight text-center">Engineered For Optimal Commuting</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-400 flex items-center justify-center font-bold text-lg border border-primary-500/20">📡</div>
                  <h4 className="text-base font-bold text-slate-200">Real-Time Estimations</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-light">Calculates passenger load variations and alerts you prior to boarding.</p>
                </div>
                <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-lg border border-emerald-500/20">💡</div>
                  <h4 className="text-base font-bold text-slate-200">Smart Schedule Advice</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-light">Automatically recommends alternative off-peak travel times to bypass congestion.</p>
                </div>
                <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center font-bold text-lg border border-pink-500/20">💼</div>
                  <h4 className="text-base font-bold text-slate-200">Government Integration</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-light">Enables officials to deploy extra bus dispatches to routes seeing high commuter loads.</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ============ SEARCH PAGE (TRIP PLANNER) ============ */}
        {currentPage === 'search' && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-slate-900/40 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-slate-100 tracking-tight">Trip Planner Search</h2>
                <p className="text-xs text-slate-400 font-light">Search state routes and check live crowd load percentages before leaving</p>
              </div>

              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                {/* Source Input */}
                <div className="md:col-span-2 relative">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">From</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">📍</span>
                    <input
                      type="text"
                      value={from}
                      onChange={handleFromChange}
                      placeholder="Source city..."
                      className="w-full bg-slate-950/60 border border-slate-800 focus:border-primary-500 rounded-xl pl-9 pr-4 py-3 text-sm text-slate-100 outline-none transition-all placeholder-slate-600 focus:ring-2 focus:ring-primary-500/10"
                    />
                  </div>
                  {filteredFromCities.length > 0 && (
                    <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-slate-800">
                      {filteredFromCities.map(city => (
                        <div 
                          key={city} 
                          className="px-4 py-2.5 hover:bg-slate-800 text-xs font-semibold cursor-pointer transition-all"
                          onClick={() => { setFrom(city); setFilteredFromCities([]); }}
                        >
                          📍 {city}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Swap Icon */}
                <div className="flex justify-center md:pb-3">
                  <button 
                    type="button" 
                    onClick={() => { const temp = from; setFrom(to); setTo(temp); }}
                    className="p-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-xl text-slate-300 hover:text-slate-100 transition-all hover:scale-105"
                  >
                    🔄
                  </button>
                </div>

                {/* Destination Input */}
                <div className="md:col-span-2 relative">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">To</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">📍</span>
                    <input
                      type="text"
                      value={to}
                      onChange={handleToChange}
                      placeholder="Destination city..."
                      className="w-full bg-slate-950/60 border border-slate-800 focus:border-primary-500 rounded-xl pl-9 pr-4 py-3 text-sm text-slate-100 outline-none transition-all placeholder-slate-600 focus:ring-2 focus:ring-primary-500/10"
                    />
                  </div>
                  {filteredToCities.length > 0 && (
                    <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-slate-800">
                      {filteredToCities.map(city => (
                        <div 
                          key={city} 
                          className="px-4 py-2.5 hover:bg-slate-800 text-xs font-semibold cursor-pointer transition-all"
                          onClick={() => { setTo(city); setFilteredToCities([]); }}
                        >
                          📍 {city}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <div className="md:col-span-5 pt-2">
                  <button 
                    type="submit" 
                    className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-3 px-6 rounded-xl border border-primary-400 transition-all hover:shadow-lg hover:shadow-primary-500/15"
                    disabled={loading}
                  >
                    {loading ? 'Querying Active Routes...' : '🔍 Find Available Buses'}
                  </button>
                </div>
              </form>
              {error && <div className="text-xs text-red-400 font-bold bg-red-950/30 border border-red-900/50 px-4 py-3 rounded-xl">{error}</div>}
            </div>

            {/* Results Section */}
            {results && results.routes && (
              <div className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-850 p-5 rounded-2xl flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-200">{results.total} Connections Discovered</h3>
                    <p className="text-xs text-slate-400">{results.from} to {results.to}</p>
                  </div>
                  <span className="text-xxs font-bold uppercase bg-slate-800/80 text-primary-400 px-3 py-1 rounded-full border border-slate-700/50">
                    Live Data
                  </span>
                </div>

                {results.routes.length === 0 ? (
                  <div className="bg-slate-900/20 border border-slate-850 py-16 rounded-3xl text-center space-y-4">
                    <span className="text-4xl">🚍</span>
                    <h4 className="text-base font-bold text-slate-300">No Direct Routes Available</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">We could not locate any active bus lines connecting these cities directly. Check for connecting state terminals or alternative spelling.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.routes.map((route, idx) => (
                      <div 
                        key={idx} 
                        className="bg-slate-900/30 hover:bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 p-5 rounded-2xl cursor-pointer transition-all flex flex-col justify-between hover:shadow-lg"
                        onClick={() => handleRouteClick(route.id)}
                      >
                        <div className="space-y-4">
                          {/* Card header */}
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h4 className="text-base font-extrabold text-slate-200 group-hover:text-slate-100">{route.name}</h4>
                              <p className="text-xs text-slate-400 mt-1 font-light flex items-center gap-1.5">
                                🏢 Operates under: <span className="font-semibold text-slate-300">{route.operator}</span>
                              </p>
                            </div>
                            <span className="text-xxs font-bold bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700/50">
                              {route.busTypes[0]}
                            </span>
                          </div>

                          {/* Stats parameters */}
                          <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-800/60 text-center">
                            <div>
                              <p className="text-xxs text-slate-500 uppercase font-semibold">Distance</p>
                              <p className="text-xs font-bold text-slate-300 mt-0.5">{route.distance}</p>
                            </div>
                            <div>
                              <p className="text-xxs text-slate-500 uppercase font-semibold">Duration</p>
                              <p className="text-xs font-bold text-slate-300 mt-0.5">{route.duration}</p>
                            </div>
                            <div>
                              <p className="text-xxs text-slate-500 uppercase font-semibold">Estimated Fare</p>
                              <p className="text-xs font-bold text-slate-300 mt-0.5">{route.fare.split('-')[0]}</p>
                            </div>
                          </div>

                          {/* Live Occupancy Info */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-400 font-light">Estimated Crowd:</span>
                              <span className="font-bold flex items-center gap-1.5" style={{ color: getLoadColor(route.loadPercentage) }}>
                                <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                {getLoadText(route.loadPercentage)} ({route.loadPercentage}%)
                              </span>
                            </div>
                            
                            {/* Occupancy Indicator Bar */}
                            <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden border border-slate-800">
                              <div 
                                className="h-full rounded-full transition-all duration-500" 
                                style={{ 
                                  width: `${route.loadPercentage}%`, 
                                  backgroundColor: getLoadColor(route.loadPercentage) 
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>

                        {/* Footer info & button */}
                        <div className="mt-5 pt-3 border-t border-slate-800/40 flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium">🕒 {route.frequency}</span>
                          <button className="text-xs font-bold text-primary-400 group-hover:text-primary-300 flex items-center gap-1 transition-all">
                            View Full Schedule →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============ ALL ROUTES PAGE ============ */}
        {currentPage === 'routes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-100 tracking-tight">Active State Route Database</h2>
                <p className="text-xs text-slate-400 font-light">Listing active routes across Punjab, Haryana, Himachal Pradesh, and Delhi</p>
              </div>
              
              {/* Reset button inside portal */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold">{allRoutes.length} active routes</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allRoutes.map((route, idx) => (
                <div 
                  key={idx} 
                  className="bg-slate-900/30 hover:bg-slate-900/60 border border-slate-850 hover:border-slate-750 p-5 rounded-2xl cursor-pointer transition-all flex flex-col justify-between"
                  onClick={() => handleRouteClick(route.id)}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xxs font-bold text-slate-500 bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-700/50">
                        {route.id}
                      </span>
                      <span className="text-xxs font-semibold bg-primary-500/10 text-primary-400 border border-primary-500/20 px-2 py-0.5 rounded-lg">
                        {route.operator}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-200">{route.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">{route.distance} • {route.duration}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Current Load: <strong className="font-semibold text-slate-200">{route.loadPercentage}%</strong></span>
                    <button className="text-xxs font-bold text-primary-400 flex items-center gap-0.5">
                      Schedule Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============ DASHBOARD PAGE (STATE FEED) ============ */}
        {currentPage === 'dashboard' && (
          <div className="space-y-8">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-100 tracking-tight">Regional Route Monitor Feed</h2>
              <p className="text-xs text-slate-400 font-light">Real-time status feed of regional route congestion and system alerts</p>
            </div>

            {/* Dashboard widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Active Routes</p>
                <h3 className="text-3xl font-extrabold text-slate-100">{dashboard?.totalRoutes || 0}</h3>
              </div>
              <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Fleet Size</p>
                <h3 className="text-3xl font-extrabold text-slate-100">{dashboard?.activeBuses || 0}</h3>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl text-center space-y-1 border-red-500/20 bg-red-950/5">
                <p className="text-xs font-semibold text-red-400 uppercase tracking-wider">Critical Overloaded Routes</p>
                <h3 className="text-3xl font-extrabold text-red-400">{dashboard?.criticalRoutes || 0}</h3>
              </div>
              <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Peak Factor</p>
                <h3 className="text-3xl font-extrabold text-primary-400">{dashboard?.timePeriod || 'Normal'}</h3>
              </div>
            </div>

            {/* System alerts */}
            <div className="bg-slate-900/20 border border-slate-850 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">🚨 System Stress Alerts</h3>

              <div className="divide-y divide-slate-855 animate-fade-in">
                {allRoutes.filter(r => r.loadPercentage > 70).map((route, idx) => (
                  <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-200">{route.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">Operated by {route.operator} • Distance: {route.distance}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-xs font-semibold text-red-400 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20">
                        {route.loadPercentage}% Load ({getLoadText(route.loadPercentage)})
                      </span>
                      <button 
                        className="text-xs font-bold text-primary-400 hover:text-slate-100 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700/60 transition-all"
                        onClick={() => handleRouteClick(route.id)}
                      >
                        Monitor
                      </button>
                    </div>
                  </div>
                ))}

                {allRoutes.filter(r => r.loadPercentage > 70).length === 0 && (
                  <div className="py-8 text-center text-xs text-slate-500 font-light">
                    ✅ All regional bus lines are operating within standard passenger limits.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============ SCHEDULE & TRAVEL ADVISOR PAGE ============ */}
        {currentPage === 'schedule' && routeSchedule && (
          <div className="space-y-8 max-w-4xl mx-auto">
            {/* Header info */}
            <div className="bg-slate-900/40 border border-slate-800 p-6 sm:p-8 rounded-3xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button 
                  className="text-xs font-bold text-slate-400 hover:text-slate-100 flex items-center gap-1.5"
                  onClick={() => setCurrentPage('search')}
                >
                  ← Back to Trip Planner
                </button>
                <span className="text-xxs font-extrabold uppercase bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700/60">
                  {routeSchedule.route.id}
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight">{routeSchedule.route.name}</h2>
                <p className="text-xs text-slate-400 mt-1 font-light">
                  Primary Carrier: <strong className="font-semibold text-slate-300">{routeSchedule.route.operator}</strong> • Route details and dynamic timing advisor
                </p>
              </div>

              {/* Grid indicators */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-800/80 text-center">
                <div>
                  <p className="text-xxs text-slate-500 uppercase font-semibold">Distance</p>
                  <p className="text-base font-bold text-slate-200 mt-0.5">{routeSchedule.route.distance}</p>
                </div>
                <div>
                  <p className="text-xxs text-slate-500 uppercase font-semibold">Duration</p>
                  <p className="text-base font-bold text-slate-200 mt-0.5">{routeSchedule.route.duration}</p>
                </div>
                <div>
                  <p className="text-xxs text-slate-500 uppercase font-semibold">Average Fare</p>
                  <p className="text-base font-bold text-slate-200 mt-0.5">{routeSchedule.route.fare}</p>
                </div>
                <div>
                  <p className="text-xxs text-slate-500 uppercase font-semibold">Active Frequency</p>
                  <p className="text-base font-bold text-slate-200 mt-0.5">{routeSchedule.route.frequency}</p>
                </div>
              </div>

              {/* Extra details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-light text-slate-300">
                <p><strong>Via Stopovers:</strong> {routeSchedule.route.via.join(' → ')}</p>
                <p><strong>Peak Occupancy Intervals:</strong> {routeSchedule.route.peakHours.join(', ')}</p>
                <p className="sm:col-span-2"><strong>Available Bus Classes:</strong> {routeSchedule.route.busTypes.join(', ')}</p>
              </div>
            </div>

            {/* Smart Passenger Recommendation Banner (Travel Advisor) */}
            {getBestTravelHour(routeSchedule.schedule) && (
              <div className="bg-primary-500/10 border border-primary-500/30 p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 text-slate-100">
                <span className="text-3xl">💡</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-primary-300 tracking-tight">Smart Commute Travel Advisor</h4>
                  <p className="text-xs text-slate-300 font-light leading-relaxed">
                    Based on dynamic database crowd analysis, the best hour to travel is <strong className="font-semibold text-white">{getBestTravelHour(routeSchedule.schedule).time}</strong>. The estimated occupancy drops to only <strong className="font-semibold text-emerald-400">{getBestTravelHour(routeSchedule.schedule).load}% ({getLoadText(getBestTravelHour(routeSchedule.schedule).load)})</strong> with a scheduled bus interval of <strong className="font-semibold text-white">{getBestTravelHour(routeSchedule.schedule).frequency}</strong>. This avoids peak rush intervals.
                  </p>
                </div>
              </div>
            )}

            {/* Hourly schedule timeline */}
            <div className="bg-slate-900/30 border border-slate-800 p-6 rounded-3xl space-y-6">
              <h3 className="text-base font-extrabold text-slate-200">Dynamic Hourly Timetable</h3>

              <div className="space-y-3">
                {/* Header list row */}
                <div className="hidden sm:grid grid-cols-5 gap-4 px-4 py-2 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                  <div>Departure Time</div>
                  <div>Passenger Volume</div>
                  <div>Scheduled Interval</div>
                  <div>Active Fleet</div>
                  <div>Occupancy Load</div>
                </div>

                {/* Timeline rows */}
                {routeSchedule.schedule.map((slot, idx) => (
                  <div 
                    key={idx} 
                    className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-4 items-center bg-slate-950/40 hover:bg-slate-900/40 border border-slate-850 px-4 py-3 rounded-xl transition-all"
                  >
                    <div className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                      <span className="sm:hidden">🕐</span> {slot.time}
                    </div>
                    <div className="text-xs text-slate-400 font-light">
                      <span className="sm:hidden text-slate-500 font-bold uppercase mr-1">Commuters:</span> {slot.passengers} pax
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      <span className="sm:hidden text-slate-500 font-bold uppercase mr-1">Interval:</span> {slot.frequency}
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      <span className="sm:hidden text-slate-500 font-bold uppercase mr-1">Fleet:</span> {slot.activeBuses} active
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xxs">
                        <span className="sm:hidden text-slate-500 font-bold uppercase">Load Factor:</span>
                        <span className="font-bold" style={{ color: getLoadColor(slot.load) }}>
                          {slot.load}% ({getLoadText(slot.load)})
                        </span>
                      </div>
                      <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden border border-slate-800">
                        <div 
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${slot.load}%`, backgroundColor: getLoadColor(slot.load) }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============ CONTACT PAGE ============ */}
        {currentPage === 'contact' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-1 text-center">
              <h2 className="text-2xl font-black text-slate-100 tracking-tight">Regional Support Center</h2>
              <p className="text-sm text-slate-400 font-light">Direct communications for regional transport queries and commuter feedback</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                <span className="text-2xl">📞</span>
                <h4 className="text-sm font-bold text-slate-200">Commuter Hotline</h4>
                <p className="text-base font-extrabold text-primary-400">1800-180-1234</p>
                <p className="text-xxs text-slate-500 leading-normal">Toll-free 24/7 operator assistance</p>
              </div>
              <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                <span className="text-2xl">📧</span>
                <h4 className="text-sm font-bold text-slate-200">Direct Support Email</h4>
                <p className="text-xs font-bold text-primary-400">support@busscheduler.in</p>
                <p className="text-xxs text-slate-500 leading-normal">Typically replies within 4 business hours</p>
              </div>
              <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
                <span className="text-2xl">📍</span>
                <h4 className="text-sm font-bold text-slate-200">Headquarters</h4>
                <p className="text-xs font-semibold text-slate-300">Transport Bhawan, Sec 17</p>
                <p className="text-xxs text-slate-500 leading-normal">Chandigarh - 160017</p>
              </div>
            </div>

            {/* Simple feedback form */}
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl space-y-4">
              <h3 className="text-base font-extrabold text-slate-200">Log Commuter Request</h3>
              <div className="space-y-4">
                <textarea 
                  placeholder="Tell us about overloaded routes, bus delay complaints, or general schedule feedback..."
                  className="w-full h-32 bg-slate-950/60 border border-slate-800 focus:border-primary-500 rounded-xl p-4 text-xs outline-none text-slate-100 transition-all placeholder-slate-650 focus:ring-2 focus:ring-primary-500/10"
                ></textarea>
                <button 
                  onClick={() => showToast('Feedback logged successfully. Thank you for helping optimize state transport.')}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold py-2.5 rounded-xl border border-slate-750 text-xs transition-all"
                >
                  Submit Feedback Request
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============ NEW GOVERNMENT PORTAL PAGE ============ */}
        {currentPage === 'government' && (
          <div className="space-y-8">
            
            {/* 1. Login Guard */}
            {!govLoggedIn ? (
              <div className="max-w-md mx-auto bg-slate-900/40 border border-slate-800 p-8 rounded-3xl shadow-2xl space-y-6">
                <div className="text-center space-y-1">
                  <span className="text-4xl">💼</span>
                  <h2 className="text-2xl font-black text-slate-100 tracking-tight">Government Portal</h2>
                  <p className="text-xs text-slate-400 font-light">Authorized regional scheduling and fleet optimization console</p>
                </div>

                <form onSubmit={handleGovLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Officer Username</label>
                    <input 
                      type="text" 
                      value={govUsername}
                      onChange={(e) => setGovUsername(e.target.value)}
                      className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none focus:border-primary-500 transition-all"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Security Password</label>
                    <input 
                      type="password" 
                      value={govPassword}
                      onChange={(e) => setGovPassword(e.target.value)}
                      className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none focus:border-primary-500 transition-all"
                    />
                  </div>

                  {govLoginError && (
                    <div className="text-xxs text-red-400 font-bold bg-red-955 border border-red-900/50 px-3 py-2 rounded-lg">
                      {govLoginError}
                    </div>
                  )}

                  <button 
                    type="submit" 
                    className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-2.5 rounded-xl border border-primary-400 text-xs transition-all hover:shadow-lg hover:shadow-primary-500/10"
                  >
                    Authenticate Officer Credentials
                  </button>

                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-slate-805"></div>
                    <span className="flex-shrink mx-4 text-[10px] text-slate-500 uppercase tracking-widest font-bold">Or Sandbox Review</span>
                    <div className="flex-grow border-t border-slate-805"></div>
                  </div>

                  <button 
                    type="button"
                    onClick={() => {
                      setGovLoggedIn(true);
                      showToast('Bypassed credentials for review. System running in sandbox simulator mode.');
                    }}
                    className="w-full bg-slate-805 hover:bg-slate-750 text-slate-300 hover:text-white font-bold py-2.5 rounded-xl border border-slate-755 text-xs transition-all"
                  >
                    ⚡ Fast Sandbox Login (1-Click Review)
                  </button>
                </form>
              </div>
            ) : (
              // 2. Authenticated Government Control Panel
              <div className="space-y-8">
                
                {/* Control Center Header banner */}
                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span>
                      <h2 className="text-xl font-black text-slate-100 tracking-tight">Government Scheduling Command Center</h2>
                    </div>
                    <p className="text-xs text-slate-400 font-light">
                      Analyze commuter stress factors, optimize regional hourly frequencies, and override bus allocations to prevent commuter crowding.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={handleGovReset}
                      className="px-3.5 py-2 text-xs font-bold bg-slate-950/80 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 rounded-xl transition-all"
                    >
                      Reset Fleet Allocations
                    </button>
                    <button 
                      onClick={() => setGovLoggedIn(false)}
                      className="px-3.5 py-2 text-xs font-bold bg-slate-950/80 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 rounded-xl transition-all"
                    >
                      Exit Console
                    </button>
                  </div>
                </div>

                {/* Subpage menu tabs */}
                <div className="flex bg-slate-900/40 border border-slate-800 p-1 rounded-xl max-w-md">
                  <button 
                    className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${govActiveTab === 'map' ? 'bg-primary-500 text-white' : 'text-slate-400 hover:text-slate-100'}`}
                    onClick={() => setGovActiveTab('map')}
                  >
                    🗺️ Live Congestion Map
                  </button>
                  <button 
                    className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${govActiveTab === 'recommendations' ? 'bg-primary-500 text-white' : 'text-slate-400 hover:text-slate-100'}`}
                    onClick={() => {
                      setGovActiveTab('recommendations');
                      fetchGovRecommendations();
                    }}
                  >
                    💡 AI Dispatch Advisor ({govRecommendations.length})
                  </button>
                  <button 
                    className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${govActiveTab === 'manual' ? 'bg-primary-500 text-white' : 'text-slate-400 hover:text-slate-100'}`}
                    onClick={() => setGovActiveTab('manual')}
                  >
                    ⚡ Demand Simulator
                  </button>
                </div>

                {/* Tab content 1: Congestion map */}
                {govActiveTab === 'map' && (
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    
                    {/* SVG Map Canvas */}
                    <div className="lg:col-span-3 bg-slate-900/30 border border-slate-850 rounded-3xl p-6 flex flex-col justify-between">
                      <div className="mb-4">
                        <h3 className="text-sm font-extrabold text-slate-200">Interactive Regional Stress Heatmap</h3>
                        <p className="text-xxs text-slate-400 font-light">Interactive representation of active routes. Colored lines reflect real-time bus passenger occupancy load.</p>
                      </div>

                      {/* Map Container */}
                      <div className="border border-slate-855 bg-slate-955/80 rounded-2xl p-4 flex justify-center items-center overflow-x-auto">
                        <svg width="550" height="460" className="max-w-full select-none animate-fade-in" style={{ background: 'transparent' }}>
                          
                          {/* Real State Boundaries - Geographically Accurate Outlines */}
                          <g>
                            {/* Punjab State Outline */}
                            <path 
                              d="M 50 100 L 220 90 L 250 120 L 290 190 L 370 200 L 350 250 L 310 270 L 270 330 L 150 310 L 130 250 L 60 210 Z" 
                              fill="rgba(79, 70, 229, 0.02)" 
                              stroke="rgba(79, 70, 229, 0.15)" 
                              strokeWidth="1.2" 
                              strokeDasharray="4,4" 
                            />
                            <text x="170" y="240" fill="rgba(79, 70, 229, 0.06)" fontSize="18" fontWeight="800" letterSpacing="4" textAnchor="middle" className="font-sans select-none pointer-events-none">PUNJAB</text>

                            {/* Haryana State Outline */}
                            <path 
                              d="M 270 330 L 310 270 L 350 250 L 370 200 L 400 240 L 420 300 L 460 310 L 510 400 L 470 450 L 380 430 L 330 380 Z" 
                              fill="rgba(6, 182, 212, 0.02)" 
                              stroke="rgba(6, 182, 212, 0.15)" 
                              strokeWidth="1.2" 
                              strokeDasharray="4,4" 
                            />
                            <text x="350" y="340" fill="rgba(6, 182, 212, 0.06)" fontSize="18" fontWeight="800" letterSpacing="4" textAnchor="middle" className="font-sans select-none pointer-events-none">HARYANA</text>

                            {/* Himachal Pradesh State Outline */}
                            <path 
                              d="M 220 90 L 250 30 L 350 20 L 450 30 L 530 110 L 510 170 L 450 220 L 370 200 L 250 120 Z" 
                              fill="rgba(236, 72, 153, 0.02)" 
                              stroke="rgba(236, 72, 153, 0.15)" 
                              strokeWidth="1.2" 
                              strokeDasharray="4,4" 
                            />
                            <text x="380" y="110" fill="rgba(236, 72, 153, 0.06)" fontSize="14" fontWeight="800" letterSpacing="4" textAnchor="middle" className="font-sans select-none pointer-events-none">HIMACHAL PRADESH</text>
                          </g>

                          {/* National Highway Shields (Tactical Road Indicators) */}
                          <g className="pointer-events-none select-none">
                            {/* NH-44 Core Corridor Shields */}
                            <g transform="translate(400, 285)">
                              <rect x="-18" y="-9" width="36" height="18" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
                              <text x="0" y="3" fill="#eab308" fontSize="7" fontWeight="900" textAnchor="middle">NH-44</text>
                            </g>
                            <g transform="translate(185, 180)">
                              <rect x="-18" y="-9" width="36" height="18" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
                              <text x="0" y="3" fill="#eab308" fontSize="7" fontWeight="900" textAnchor="middle">NH-44</text>
                            </g>
                            {/* NH-5 Gateway Shield */}
                            <g transform="translate(380, 197)">
                              <rect x="-18" y="-9" width="36" height="18" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
                              <text x="0" y="3" fill="#eab308" fontSize="7" fontWeight="900" textAnchor="middle">NH-5</text>
                            </g>
                            {/* NH-3 Mountain Shield */}
                            <g transform="translate(335, 90)">
                              <rect x="-18" y="-9" width="36" height="18" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
                              <text x="0" y="3" fill="#eab308" fontSize="7" fontWeight="900" textAnchor="middle">NH-3</text>
                            </g>
                            {/* NH-7 Bathinda Shield */}
                            <g transform="translate(230, 270)">
                              <rect x="-18" y="-9" width="36" height="18" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
                              <text x="0" y="3" fill="#eab308" fontSize="7" fontWeight="900" textAnchor="middle">NH-7</text>
                            </g>
                            {/* NH-503 Una Shield */}
                            <g transform="translate(295, 160)">
                              <rect x="-18" y="-9" width="36" height="18" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
                              <text x="0" y="3" fill="#eab308" fontSize="7" fontWeight="900" textAnchor="middle">NH-503</text>
                            </g>
                          </g>

                          {/* Render dynamic route paths */}
                          {allRoutes.map((route, idx) => {
                            const startNode = getCityCoords(route.from);
                            const endNode = getCityCoords(route.to);
                            const pathColor = getLoadColor(route.loadPercentage);
                            
                            return (
                              <g key={idx}>
                                <line 
                                  x1={startNode.x} 
                                  y1={startNode.y} 
                                  x2={endNode.x} 
                                  y2={endNode.y} 
                                  stroke={pathColor}
                                  strokeWidth="2.5"
                                  className="map-route-line"
                                  strokeOpacity="0.8"
                                />
                                {/* Pulsing bus dot along the line for stress routes */}
                                {route.loadPercentage > 60 && (
                                  <circle r="4" fill={pathColor} className="route-path-line">
                                    <animateMotion 
                                      dur={`${20 - (route.loadPercentage * 0.15)}s`} 
                                      repeatCount="indefinite" 
                                      path={`M ${startNode.x} ${startNode.y} L ${endNode.x} ${endNode.y}`} 
                                    />
                                  </circle>
                                )}
                              </g>
                            );
                          })}

                          {/* Render regional cities node dots */}
                          {mapCities.map((city, idx) => (
                            <g key={idx} className="map-node group" onClick={() => {
                              setFrom(city.name);
                              showToast(`Focused query node: ${city.name}. Input loaded into trip planner.`);
                            }}>
                              <circle 
                                cx={city.x} 
                                cy={city.y} 
                                r="5.5" 
                                fill={city.state === 'Punjab' ? '#4f46e5' : city.state === 'Haryana' ? '#06b6d4' : city.state === 'Himachal' ? '#ec4899' : '#ffffff'} 
                                stroke="#1e293b"
                                strokeWidth="1.5"
                              />
                              <text 
                                x={city.x + 9} 
                                y={city.y + 4} 
                                fill="#94a3b8" 
                                fontSize="9" 
                                fontWeight="600"
                                className="group-hover:fill-slate-100 transition-all font-sans"
                              >
                                {city.name}
                              </text>
                            </g>
                          ))}
                        </svg>
                      </div>

                      {/* Map legend */}
                      <div className="mt-4 flex flex-wrap gap-4 text-xxs font-bold uppercase tracking-wider text-slate-400 border-t border-slate-805 pt-4">
                        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-green-500"></span> Low (&lt;40%)</span>
                        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-yellow-500"></span> Mod (40-60%)</span>
                        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-orange-500"></span> Heavy (60-80%)</span>
                        <span className="flex items-center gap-1.5 flex-grow"><span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse"></span> Critical Overload (&gt;80%)</span>
                        <span className="text-slate-500">💡 Click city nodes to target trip planning inputs</span>
                      </div>
                    </div>

                    {/* Regional Route stress auditor list */}
                    <div className="lg:col-span-2 bg-slate-900/30 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-sm font-extrabold text-slate-200">Active Regional Stress Audit</h3>
                          <p className="text-xxs text-slate-400 font-light">Listing active routes sorted by current passenger occupancy</p>
                        </div>

                        {/* Search input inside government dashboard */}
                        <input 
                          type="text" 
                          placeholder="Search routes by name or ID..."
                          value={govSearchQuery}
                          onChange={(e) => setGovSearchQuery(e.target.value)}
                          className="w-full bg-slate-950/60 border border-slate-805 focus:border-primary-500 rounded-xl px-4 py-2.5 text-xs text-slate-200 outline-none placeholder-slate-650"
                        />

                        {/* Route stress items */}
                        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                          {allRoutes
                            .filter(r => r.name.toLowerCase().includes(govSearchQuery.toLowerCase()) || r.id.toLowerCase().includes(govSearchQuery.toLowerCase()))
                            .sort((a, b) => b.loadPercentage - a.loadPercentage)
                            .map((route, idx) => (
                              <div key={idx} className="bg-slate-955 border border-slate-850 p-3.5 rounded-xl space-y-2 flex items-center justify-between">
                                <div className="space-y-1">
                                  <h4 className="text-xs font-bold text-slate-200">{route.name}</h4>
                                  <p className="text-[10px] text-slate-500 font-medium">Frequency: {route.frequency} • {route.activeBuses} active buses</p>
                                </div>

                                <div className="text-right">
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${getLoadBgClass(route.loadPercentage)}`}>
                                    {route.loadPercentage}%
                                  </span>
                                  <button 
                                    onClick={() => handleRouteClick(route.id)}
                                    className="block text-[9px] font-extrabold text-primary-400 hover:text-slate-100 transition-all mt-1"
                                  >
                                    Edit Schedule
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* Tab content 2: AI Dispatch suggestions */}
                {govActiveTab === 'recommendations' && (
                  <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 space-y-6">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-200">AI Scheduling Allocation & Dispatch Advisor</h3>
                      <p className="text-xxs text-slate-400 font-light">AI models continuously audit scheduled hourly routes. Suggested dispatch increases reduce passenger load profiles to healthy comfort levels (&lt;70%).</p>
                    </div>

                    <div className="space-y-3">
                      {/* Timeline Table row headers */}
                      <div className="hidden sm:grid grid-cols-6 gap-4 px-4 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                        <div>Route Name</div>
                        <div>Interval Time</div>
                        <div>Estimated Occupants</div>
                        <div>Current Load</div>
                        <div>AI Recommendation</div>
                        <div className="text-right">Action Trigger</div>
                      </div>

                      {/* Timeline Table recommendations lists */}
                      {govRecommendations.map((rec, idx) => (
                        <div 
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-6 gap-3 sm:gap-4 items-center bg-slate-950/40 hover:bg-slate-900/40 border border-slate-850 px-4 py-3.5 rounded-xl transition-all"
                        >
                          <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="sm:hidden">🚍</span> {rec.routeName}
                          </div>
                          
                          <div className="text-xs text-slate-400 font-medium">
                            <span className="sm:hidden text-slate-500 font-bold uppercase mr-1">Time Slot:</span> {rec.time}
                          </div>

                          <div className="text-xs text-slate-400 font-light">
                            <span className="sm:hidden text-slate-500 font-bold uppercase mr-1">Commuters:</span> {rec.passengers} Commuters
                          </div>

                          <div className="text-xs font-bold" style={{ color: getLoadColor(rec.currentLoad) }}>
                            <span className="sm:hidden text-slate-500 font-bold uppercase mr-1">Current Load:</span> {rec.currentLoad}% ({rec.urgency})
                          </div>

                          <div className="text-xs text-indigo-300 font-semibold bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-xl w-fit">
                            <span className="sm:hidden text-slate-500 font-bold uppercase mr-1 block mb-1">AI Suggestion:</span> 
                            ⚡ Dispatch +{rec.recommendedExtra} Bus(es)
                          </div>

                          <div className="sm:text-right">
                            <button 
                              onClick={() => handleGovDispatch(rec.routeId, rec.hour, rec.recommendedExtra)}
                              className="bg-primary-500 hover:bg-primary-600 text-white text-[10px] font-bold px-3 py-2 rounded-lg border border-primary-400 transition-all hover:scale-105 shadow-md shadow-primary-500/10"
                            >
                              Approve & Deploy
                            </button>
                          </div>
                        </div>
                      ))}

                      {govRecommendations.length === 0 && (
                        <div className="py-12 text-center text-xs text-slate-500 font-light bg-slate-950/30 rounded-2xl border border-slate-850">
                          🎉 All routes across all hours are operating efficiently within comfort limits. No extra dispatches needed!
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab content 3: Manual overrides simulation */}
                {govActiveTab === 'manual' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Override Form */}
                    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 shadow-xl">
                      <div className="mb-6 space-y-1">
                        <h3 className="text-sm font-extrabold text-slate-200">Commute Demand Simulation Override</h3>
                        <p className="text-xxs text-slate-400 font-light">Inject simulated peak passenger volumes for holiday traffic spikes or festival events to optimize schedules beforehand.</p>
                      </div>

                      <form onSubmit={handleGovOverride} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Select Transport Route</label>
                          <select 
                            value={govSelectedRouteId} 
                            onChange={(e) => setGovSelectedRouteId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-primary-500"
                          >
                            <option value="">-- Choose Route --</option>
                            {allRoutes.map(route => (
                              <option key={route.id} value={route.id}>
                                {route.id} - {route.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Simulated Hour</label>
                            <select 
                              value={govSimulateHour} 
                              onChange={(e) => setGovSimulateHour(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-primary-500"
                            >
                              {Array.from({ length: 19 }, (_, i) => i + 5).map(h => (
                                <option key={h} value={h}>
                                  {h.toString().padStart(2, '0')}:00
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Estimated Commuters</label>
                            <input 
                              type="number" 
                              min="10" 
                              max="300"
                              value={govSimulatePassengers} 
                              onChange={(e) => setGovSimulatePassengers(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-primary-500"
                            />
                          </div>
                        </div>

                        <button 
                          type="submit" 
                          className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-2.5 rounded-xl border border-primary-400 text-xs transition-all"
                        >
                          Inject Simulated Peak Demand
                        </button>
                      </form>
                    </div>

                    {/* Manual Dispatch Form */}
                    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className="text-sm font-extrabold text-slate-200">Instant Fleet Dispatch overrides</h3>
                          <p className="text-xxs text-slate-400 font-light">Deploy extra buses to a specific hour slot manually. Immediately affects active passenger routing schedules.</p>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Select Transport Route</label>
                            <select 
                              value={govSelectedRouteId} 
                              onChange={(e) => setGovSelectedRouteId(e.target.value)}
                              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-primary-500"
                            >
                              <option value="">-- Choose Route --</option>
                              {allRoutes.map(route => (
                                <option key={route.id} value={route.id}>
                                  {route.id} - {route.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Dispatch Hour</label>
                              <select 
                                value={govDispatchHour} 
                                onChange={(e) => setGovDispatchHour(e.target.value)}
                                className="w-full bg-slate-955 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-primary-500"
                              >
                                {Array.from({ length: 19 }, (_, i) => i + 5).map(h => (
                                  <option key={h} value={h}>
                                    {h.toString().padStart(2, '0')}:00
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider">Extra Fleet Allocated</label>
                              <input 
                                type="number" 
                                min="1" 
                                max="10"
                                value={govDispatchExtraBuses} 
                                onChange={(e) => setGovDispatchExtraBuses(e.target.value)}
                                className="w-full bg-slate-955 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-primary-500"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <button 
                        type="button" 
                        onClick={() => {
                          if (!govSelectedRouteId) {
                            showToast('Please select a route first');
                            return;
                          }
                          handleGovDispatch(govSelectedRouteId, govDispatchHour, govDispatchExtraBuses);
                        }}
                        className="w-full bg-slate-800 hover:bg-slate-700 text-indigo-400 hover:text-white font-bold py-2.5 rounded-xl border border-slate-700 text-xs transition-all mt-4"
                      >
                        🚀 Dispatch Fleet Allocations
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-8 text-center text-xs text-slate-500 space-y-2 mt-auto">
        <p className="font-semibold text-slate-400">© 2026 Smart Bus Scheduler | Regional Transport Authorities</p>
        <p className="font-light max-w-md mx-auto leading-relaxed px-4">
          Optimizing passenger congestion across Punjab, Haryana, and Himachal Pradesh. Backed by real-time GPS load estimations and dynamic fleet allocations.
        </p>
      </footer>
    </div>
  );
}

export default App;
