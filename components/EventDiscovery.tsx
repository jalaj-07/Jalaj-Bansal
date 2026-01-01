import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Event } from '../types';
import { Search, Filter, Map as MapIcon, List, Calendar, Navigation, X, Crosshair, Clock, IndianRupee, RotateCcw, Sun, Moon, Sunrise, MapPin, Globe, Music, Cpu, Users, Heart, Palette, Utensils, Plus, Minus, Move, CalendarDays, ArrowDownUp } from 'lucide-react';
import EventCard, { RsvpStatus } from './EventCard';
import { Backend } from '../services/backend';
import { useToast } from './ToastContext';
import { useSearchParams, Link } from 'react-router-dom';
import EditEventModal from './EditEventModal';

const EventCardSkeleton = () => (
  <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm h-full flex flex-col animate-pulse">
    <div className="h-64 bg-slate-200"></div>
    <div className="p-6 flex-1 space-y-4">
      <div className="flex gap-4">
        <div className="w-16 h-16 bg-slate-200 rounded-2xl"></div>
        <div className="flex-1 space-y-2">
          <div className="h-6 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      </div>
      <div className="h-4 bg-slate-200 rounded w-full"></div>
      <div className="h-10 bg-slate-200 rounded-xl w-full mt-auto"></div>
    </div>
  </div>
);

// Types for Map Clustering
interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  event?: Event;
}

interface Cluster {
  id: string;
  lat: number;
  lng: number;
  count: number;
  points: MapPoint[];
}

const EventDiscovery: React.FC = () => {
  const [filterCategory, setFilterCategory] = useState('All');
  const [activeView, setActiveView] = useState<'list' | 'map'>('list');
  const [mapType, setMapType] = useState<'standard' | 'satellite'>('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Advanced Filters State
  const [showFilters, setShowFilters] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxDistance, setMaxDistance] = useState<number>(100); // Miles
  const [timeOfDay, setTimeOfDay] = useState<string>('Any'); // Any, Morning, Afternoon, Evening
  const [maxPrice, setMaxPrice] = useState<number>(10000); // Slider Value
  
  // Sorting State
  const [sortBy, setSortBy] = useState<'date' | 'popularity' | 'price'>('date');
  
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationStatus, setLocationStatus] = useState<'default' | 'locating' | 'found'>('default');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null); // For Map

  // Edit Modal State
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  // Map Interaction State
  const [viewState, setViewState] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Data State
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [rsvps, setRsvps] = useState<Record<string, RsvpStatus>>({});
  const { addToast } = useToast();

  // Sync with URL params
  useEffect(() => {
    const query = searchParams.get('q');
    if (query !== null) {
      setSearchQuery(query);
    }
  }, [searchParams]);

  // Search Suggestion Logic
  useEffect(() => {
    if (searchQuery.length > 1) {
       const matches = events
         .filter(e => 
            e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            e.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.location.toLowerCase().includes(searchQuery.toLowerCase())
         )
         .map(e => e.title)
         .slice(0, 5);
       setSearchSuggestions(Array.from(new Set(matches)));
    } else {
       setSearchSuggestions([]);
    }
  }, [searchQuery, events]);

  const handleSearchSelect = (term: string) => {
      setSearchQuery(term);
      setSearchSuggestions([]);
      // Optionally update URL
      setSearchParams(prev => {
          prev.set('q', term);
          return prev;
      });
  };

  // Initialize RSVP Data & Geolocation & Fetch Events
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        // Simulate slightly longer load for skeleton demo
        await new Promise(r => setTimeout(r, 800)); 
        
        const [eventList, clientData] = await Promise.all([
          Backend.API.getEvents(),
          Backend.API.getClientDashboard()
        ]);
        
        if (isMounted) {
          setEvents(eventList);
          if (clientData.rsvps) setRsvps(clientData.rsvps);
          setLoading(false);
        }
      } catch (e) {
        console.error("Failed to load data", e);
        if (isMounted) setLoading(false);
      }
    };
    loadData();

    // Subscribe to updates
    const unsubscribeClient = Backend.API.subscribe('CLIENT', (data) => {
      if (isMounted && data.rsvps) setRsvps(data.rsvps);
    });

    // Get User Location
    if (navigator.geolocation) {
      if (isMounted) setLocationStatus('locating');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (isMounted) {
            setUserLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
            setLocationStatus('found');
          }
        },
        (err) => {
          console.log("Location access denied/error, using default (Austin, TX)");
          if (isMounted) setLocationStatus('default');
        }
      );
    }

    return () => {
      isMounted = false;
      unsubscribeClient();
    };
  }, [addToast]);

  // --- Map Interaction Logic ---

  // Global Drag Listeners to prevent sticking when mouse leaves div
  useEffect(() => {
    const handleGlobalMove = (e: MouseEvent) => {
        if (isDragging) {
            e.preventDefault();
            const newX = e.clientX - dragStartRef.current.x;
            const newY = e.clientY - dragStartRef.current.y;
            setViewState(prev => ({ ...prev, x: newX, y: newY }));
        }
    };
    const handleGlobalUp = () => {
        if (isDragging) setIsDragging(false);
    };

    if (isDragging) {
        window.addEventListener('mousemove', handleGlobalMove);
        window.addEventListener('mouseup', handleGlobalUp);
    }
    return () => {
        window.removeEventListener('mousemove', handleGlobalMove);
        window.removeEventListener('mouseup', handleGlobalUp);
    };
  }, [isDragging]);

  // Non-passive wheel listener to prevent default scrolling while zooming
  useEffect(() => {
      const container = mapContainerRef.current;
      if (!container) return;

      const onWheel = (e: WheelEvent) => {
          if (activeView === 'map') {
              e.preventDefault();
              const scaleAdjustment = e.deltaY > 0 ? -0.2 : 0.2;
              setViewState(prev => {
                  const newScale = Math.min(Math.max(1, prev.scale + scaleAdjustment), 8); // Max zoom 8x, Min 1x
                  return { ...prev, scale: newScale };
              });
          }
      };

      container.addEventListener('wheel', onWheel, { passive: false });
      return () => container.removeEventListener('wheel', onWheel);
  }, [activeView]);

  const handleMouseDown = (e: React.MouseEvent) => {
      if (activeView !== 'map') return;
      e.preventDefault();
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX - viewState.x, y: e.clientY - viewState.y };
  };

  const handleZoom = (delta: number) => {
      setViewState(prev => {
          const newScale = Math.min(Math.max(1, prev.scale + delta), 8); 
          return { ...prev, scale: newScale };
      });
  };

  const resetView = () => {
      setViewState({ scale: 1, x: 0, y: 0 });
  };

  const centerOnLocation = () => {
      if (!userLocation) {
          if (navigator.geolocation) {
              addToast('Requesting location...', 'info');
              setLocationStatus('locating');
              navigator.geolocation.getCurrentPosition(
                  (p) => {
                      setUserLocation({lat: p.coords.latitude, lng: p.coords.longitude});
                      setLocationStatus('found');
                      addToast('Location found! Centering map.', 'success');
                      
                      // Auto center logic reusing the effect
                      if (mapContainerRef.current) {
                          const topPct = ((90 - p.coords.latitude) / 180);
                          const leftPct = ((p.coords.longitude + 180) / 360);
                          const containerW = mapContainerRef.current.offsetWidth;
                          const containerH = mapContainerRef.current.offsetHeight;
                          const targetScale = 3;
                          const offsetX = -(leftPct - 0.5) * containerW * targetScale;
                          const offsetY = -(topPct - 0.5) * containerH * targetScale;
                          setViewState({ scale: targetScale, x: offsetX, y: offsetY });
                      }
                  },
                  () => {
                      addToast('Could not access location', 'error');
                      setLocationStatus('default');
                  }
              )
          } else {
              addToast('Location not supported', 'error');
          }
          return;
      }

      if (!mapContainerRef.current) return;

      const topPct = ((90 - userLocation.lat) / 180);
      const leftPct = ((userLocation.lng + 180) / 360);

      const containerW = mapContainerRef.current.offsetWidth;
      const containerH = mapContainerRef.current.offsetHeight;

      const targetScale = 3;
      
      const offsetX = -(leftPct - 0.5) * containerW * targetScale;
      const offsetY = -(topPct - 0.5) * containerH * targetScale;

      setViewState({
          scale: targetScale,
          x: offsetX,
          y: offsetY
      });
      addToast('Centered on your location', 'success');
  };

  const centerOnCluster = (lat: number, lng: number) => {
      if (!mapContainerRef.current) return;
      
      const topPct = ((90 - lat) / 180);
      const leftPct = ((lng + 180) / 360);
      const containerW = mapContainerRef.current.offsetWidth;
      const containerH = mapContainerRef.current.offsetHeight;
      const targetScale = Math.min(viewState.scale + 3, 8); // Zoom in significantly
      
      const offsetX = -(leftPct - 0.5) * containerW * targetScale;
      const offsetY = -(topPct - 0.5) * containerH * targetScale;

      setViewState({ scale: targetScale, x: offsetX, y: offsetY });
  }

  const showInList = (eventId: string) => {
      setActiveView('list');
      // Delay to allow view switch and render
      setTimeout(() => {
          const el = document.getElementById(`event-card-${eventId}`);
          if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              // Highlight effect
              const inner = el.firstElementChild as HTMLElement;
              if (inner) {
                  inner.style.transition = 'box-shadow 0.3s';
                  inner.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.5)';
                  setTimeout(() => { inner.style.boxShadow = ''; }, 2000);
              }
          }
      }, 100);
  };

  const handleRsvpChange = async (eventId: string, status: RsvpStatus) => {
    // Optimistic Update
    setRsvps(prev => {
        const next = { ...prev };
        if (status === null) delete next[eventId];
        else next[eventId] = status;
        return next;
    });

    try {
      await Backend.API.updateRsvp(eventId, status);
      if (status === 'attending') addToast('RSVP Confirmed! You are going.', 'success');
      else if (status === 'interested') addToast('Event saved to your interests.', 'info');
      else addToast('RSVP removed.', 'info');
    } catch (e) {
      addToast('Failed to update RSVP', 'error');
    }
  };

  const handleEditSave = async (updatedEvent: Partial<Event>) => {
    if (!editingEvent) return;
    try {
        const result = await Backend.API.updateEvent(editingEvent.id, updatedEvent);
        setEvents(prev => prev.map(e => e.id === result.id ? result : e));
        addToast('Event updated successfully', 'success');
    } catch (error) {
        addToast('Failed to update event', 'error');
    }
  };

  const getPriceValue = (priceStr: string | undefined) => {
     if (!priceStr || priceStr === 'Free') return 0;
     const num = parseFloat(priceStr.replace(/[^0-9.]/g, ''));
     return isNaN(num) ? 0 : num;
  };

  // Filter & Sort Logic
  const filteredEvents = useMemo(() => {
    let result = events.filter(e => {
      // 1. Search
      if (searchQuery) {
         const query = searchQuery.toLowerCase();
         if (
           !e.title.toLowerCase().includes(query) && 
           !e.description.toLowerCase().includes(query) &&
           !e.location.toLowerCase().includes(query)
         ) {
           return false;
         }
      }
      // 2. Category
      if (filterCategory !== 'All' && e.category !== filterCategory) return false;
      
      // 3. Date Range
      if (startDate) {
        const eventTime = new Date(e.date).getTime();
        const startTime = new Date(startDate).setHours(0,0,0,0);
        if (eventTime < startTime) return false;
      }
      if (endDate) {
        const eventTime = new Date(e.date).getTime();
        const endTime = new Date(endDate).setHours(23, 59, 59, 999);
        if (eventTime > endTime) return false;
      }

      // 4. Time of Day
      if (timeOfDay !== 'Any') {
        const hour = new Date(e.date).getHours();
        if (timeOfDay === 'Morning') {
          if (hour < 5 || hour >= 12) return false; 
        } else if (timeOfDay === 'Afternoon') {
          if (hour < 12 || hour >= 17) return false;
        } else if (timeOfDay === 'Evening') {
          if (hour < 17 && hour < 5) return false; // Basic check for evening/night
        }
      }

      // 5. Price
      const priceVal = getPriceValue(e.price);
      if (priceVal > maxPrice) return false;

      // 6. Distance
      if (maxDistance < 100) { 
           if (e.coordinates) {
               const userLat = userLocation ? userLocation.lat : 30.2672; 
               const userLng = userLocation ? userLocation.lng : -97.7431;
               const R = 3958.8; // Radius of earth in Miles
               const dLat = (e.coordinates.lat - userLat) * Math.PI / 180;
               const dLon = (e.coordinates.lng - userLng) * Math.PI / 180;
               const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(userLat * Math.PI / 180) * Math.cos(e.coordinates.lat * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
               const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
               const d = R * c;
               if (d > maxDistance) return false;
           }
      }
      return true;
    });

    // 7. Sort
    return result.sort((a, b) => {
        if (sortBy === 'date') {
            return new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'popularity') {
            return b.attendees - a.attendees;
        } else if (sortBy === 'price') {
            return getPriceValue(a.price) - getPriceValue(b.price);
        }
        return 0;
    });
  }, [events, searchQuery, filterCategory, startDate, endDate, maxDistance, timeOfDay, maxPrice, userLocation, sortBy]);

  // Clustering Logic
  const clusters = useMemo(() => {
      const points: MapPoint[] = filteredEvents.map(e => ({
          id: e.id,
          lat: e.coordinates?.lat || 0,
          lng: e.coordinates?.lng || 0,
          event: e
      })).filter(p => p.lat !== 0); // Exclude events without coords

      const clusterRadius = 6 / viewState.scale; // Adjustable clustering radius
      const result: (MapPoint | Cluster)[] = [];
      const visited = new Set<string>();

      points.forEach(point => {
          if (visited.has(point.id)) return;

          const neighbors = points.filter(p => {
              if (p.id === point.id || visited.has(p.id)) return false;
              const d = Math.sqrt(Math.pow(p.lat - point.lat, 2) + Math.pow(p.lng - point.lng, 2));
              return d < clusterRadius;
          });

          if (neighbors.length > 0) {
              const clusterPoints = [point, ...neighbors];
              clusterPoints.forEach(p => visited.add(p.id));
              
              // Calculate centroid
              const avgLat = clusterPoints.reduce((sum, p) => sum + p.lat, 0) / clusterPoints.length;
              const avgLng = clusterPoints.reduce((sum, p) => sum + p.lng, 0) / clusterPoints.length;

              result.push({
                  id: `cluster-${point.id}`,
                  lat: avgLat,
                  lng: avgLng,
                  count: clusterPoints.length,
                  points: clusterPoints
              });
          } else {
              visited.add(point.id);
              result.push(point);
          }
      });

      return result;
  }, [filteredEvents, viewState.scale]);

  const clearAllFilters = () => {
    setStartDate('');
    setEndDate('');
    setMaxDistance(100);
    setFilterCategory('All');
    setSearchQuery('');
    setTimeOfDay('Any');
    setMaxPrice(10000);
    setSortBy('date');
    addToast('All filters cleared', 'info');
  };

  const getCategoryIcon = (category: string) => {
    switch(category) {
        case 'Music': return <Music size={14} />;
        case 'Tech': return <Cpu size={14} />;
        case 'Social': return <Users size={14} />;
        case 'Wedding': return <Heart size={14} />;
        case 'Art': return <Palette size={14} />;
        case 'Food': return <Utensils size={14} />;
        default: return <MapPin size={14} />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
        case 'Music': return 'bg-violet-500';
        case 'Tech': return 'bg-blue-500';
        case 'Social': return 'bg-orange-500';
        case 'Wedding': return 'bg-pink-500';
        case 'Art': return 'bg-red-500';
        case 'Food': return 'bg-green-500';
        default: return 'bg-slate-900';
    }
  };

  const timeOptions = [
    { label: 'Any', icon: Clock, desc: 'All Day' },
    { label: 'Morning', icon: Sunrise, desc: '5AM - 12PM' },
    { label: 'Afternoon', icon: Sun, desc: '12PM - 5PM' },
    { label: 'Evening', icon: Moon, desc: '5PM - Late' }
  ];

  return (
    <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto min-h-screen">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row justify-between items-end mb-8 gap-6">
        <div className="w-full lg:w-1/2">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Discover Experiences</h1>
          <p className="text-slate-500 text-lg">Curated events for you based on your interests.</p>
          
          <div className="relative mt-6 max-w-lg">
              <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search events, locations, or vibes..."
                      className="w-full pl-12 pr-10 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-primary/20 outline-none text-slate-700 font-medium transition-all focus:border-primary"
                  />
                  {searchQuery && (
                    <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition"
                    >
                        <X size={16} />
                    </button>
                  )}
              </div>
              {searchSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in-up">
                      {searchSuggestions.map((suggestion, idx) => (
                          <button
                              key={idx}
                              onClick={() => handleSearchSelect(suggestion)}
                              className="w-full text-left px-6 py-3 hover:bg-slate-50 text-slate-700 font-medium text-sm flex items-center gap-2 transition-colors border-b border-slate-50 last:border-0"
                          >
                              <Search size={14} className="text-slate-400" /> {suggestion}
                          </button>
                      ))}
                  </div>
              )}
          </div>
        </div>

        <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
          <div className="flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
             <button 
               onClick={() => setActiveView('list')}
               className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeView === 'list' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
             >
               <List size={18} /> List
             </button>
             <button 
               onClick={() => setActiveView('map')}
               className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeView === 'map' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
             >
               <MapIcon size={18} /> Map
             </button>
          </div>
          <button 
             onClick={() => setShowFilters(!showFilters)}
             className={`px-5 py-3 border rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm transition ${showFilters ? 'bg-primary border-primary text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
             <Filter className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      <div 
        className={`overflow-hidden transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${
            showFilters ? 'max-h-[800px] opacity-100 mb-8' : 'max-h-0 opacity-0 mb-0'
        }`}
      >
         <div className="p-8 bg-white rounded-[2rem] border border-slate-100 shadow-xl relative">
            <div className="flex justify-between items-center mb-8 border-b border-slate-50 pb-4">
               <h3 className="font-bold text-slate-900 text-xl">Refine Search</h3>
               <button 
                  onClick={clearAllFilters}
                  className="text-sm font-bold text-red-500 hover:text-red-600 transition flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-red-50"
               >
                  <RotateCcw size={14} /> Reset
               </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Column 1: Date & Distance (5 cols) */}
                <div className="lg:col-span-5 space-y-8">
                   <div className="space-y-4">
                       <label className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                          <CalendarDays size={14} /> Date Range
                       </label>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="relative group">
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                                <Calendar size={18} />
                             </div>
                             <span className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-400 group-focus-within:text-primary transition-colors">FROM</span>
                             <input 
                                 type="date" 
                                 value={startDate}
                                 onChange={(e) => setStartDate(e.target.value)}
                                 className="w-full pl-10 pr-3 py-4 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-slate-700 text-sm shadow-sm transition-all"
                             />
                          </div>
                          <div className="relative group">
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                                <Calendar size={18} />
                             </div>
                             <span className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-400 group-focus-within:text-primary transition-colors">TO</span>
                             <input 
                                 type="date" 
                                 value={endDate}
                                 onChange={(e) => setEndDate(e.target.value)}
                                 className="w-full pl-10 pr-3 py-4 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium text-slate-700 text-sm shadow-sm transition-all"
                             />
                          </div>
                       </div>
                   </div>

                   <div className="space-y-4">
                       <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                             <Navigation size={14} /> Max Distance
                          </label>
                          <span className="text-xs font-bold text-primary bg-indigo-50 px-2 py-1 rounded-md">
                             {maxDistance < 100 ? `${maxDistance} miles` : 'Global'}
                          </span>
                       </div>
                       <input 
                           type="range" 
                           min="1" 
                           max="100" 
                           value={maxDistance}
                           onChange={(e) => setMaxDistance(parseInt(e.target.value))}
                           className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary"
                       />
                       <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                           <span>1 mi</span>
                           <span>25 mi</span>
                           <span>50 mi</span>
                           <span>100+ mi</span>
                       </div>
                   </div>
                </div>

                {/* Column 2: Time of Day (4 cols) */}
                <div className="lg:col-span-4 space-y-3">
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                      <Clock size={14} /> Time of Day
                   </label>
                   <div className="grid grid-cols-2 gap-3 h-full pb-2">
                     {timeOptions.map((option) => (
                        <button
                           key={option.label}
                           onClick={() => setTimeOfDay(option.label)}
                           className={`relative p-3 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center gap-2 text-center group ${
                              timeOfDay === option.label 
                                 ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-900/20 transform scale-105 z-10' 
                                 : 'bg-white border-slate-100 text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md'
                           }`}
                        >
                           <option.icon size={22} className={timeOfDay === option.label ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 transition-colors'} />
                           <span className="text-xs font-bold">{option.label}</span>
                           <span className={`text-[10px] ${timeOfDay === option.label ? 'text-slate-300' : 'text-slate-400 opacity-70'}`}>{option.desc}</span>
                           {timeOfDay === option.label && (
                               <div className="absolute top-2 right-2 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                           )}
                        </button>
                     ))}
                   </div>
                </div>

                {/* Column 3: Price (3 cols) */}
                <div className="lg:col-span-3 space-y-3">
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                      <IndianRupee size={14} /> Max Price
                   </label>
                   <div className="bg-slate-50 rounded-2xl border border-slate-100 p-6 flex flex-col items-center justify-center h-[160px]">
                      <div className="text-3xl font-extrabold text-slate-900 mb-2">
                         {maxPrice >= 10000 ? 'Any' : `₹${maxPrice}`}
                      </div>
                      <span className="text-xs text-slate-500 font-medium mb-6">Maximum budget</span>
                      <input 
                          type="range" 
                          min="0" 
                          max="10000" 
                          step="500"
                          value={maxPrice}
                          onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                   </div>
                </div>
            </div>
         </div>
      </div>

      {/* Categories */}
      <div className="flex gap-3 overflow-x-auto pb-2 mb-8 no-scrollbar">
        {['All', 'Music', 'Tech', 'Social', 'Wedding', 'Art', 'Food'].map(cat => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap border ${
              filterCategory === cat 
                ? 'bg-primary text-white border-primary shadow-lg shadow-indigo-500/25' 
                : 'bg-white text-slate-600 border-slate-200 hover:border-primary hover:text-primary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Content View Switch */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {[1,2,3,4,5,6].map(i => <EventCardSkeleton key={i} />)}
        </div>
      ) : activeView === 'list' ? (
        <div>
          <div className="flex justify-between items-center mb-6 animate-fade-in-up">
              <p className="text-slate-500">Showing <span className="font-bold text-slate-900">{filteredEvents.length}</span> events</p>
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
                  <span className="text-sm text-slate-500 flex items-center gap-1"><ArrowDownUp size={14} /> Sort by:</span>
                  <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer p-1"
                  >
                      <option value="date">Date (Soonest)</option>
                      <option value="popularity">Popularity</option>
                      <option value="price">Price (Low to High)</option>
                  </select>
              </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event, idx) => (
                <div id={`event-card-${event.id}`} key={event.id} className="h-full">
                  <EventCard 
                    event={event} 
                    rsvpStatus={rsvps[event.id] || null}
                    onRsvp={(status) => handleRsvpChange(event.id, status)}
                    onEdit={(ev) => setEditingEvent(ev)}
                    style={{ animationDelay: `${idx * 100}ms` }} 
                  />
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center animate-fade-in-up">
                 <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <Search size={32} />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900">No events found</h3>
                 <p className="text-slate-500 mb-6">Try adjusting your filters or search terms.</p>
                 <button 
                    onClick={clearAllFilters}
                    className="px-6 py-2 bg-slate-900 text-white rounded-full text-sm font-bold hover:bg-primary transition"
                 >
                   Clear All Filters
                 </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Enhanced Map View Implementation */
        <div 
          ref={mapContainerRef}
          className={`h-[700px] w-full rounded-[2rem] overflow-hidden border border-slate-200 shadow-2xl relative bg-slate-100 animate-fade-in-up group select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onClick={() => setSelectedEventId(null)}
          onMouseDown={handleMouseDown}
          onMouseLeave={() => setIsDragging(false)}
        >
           {/* Map Filters Overlay */}
           <div className="absolute top-6 left-6 z-30 flex gap-2 overflow-x-auto max-w-[calc(100%-150px)] no-scrollbar pb-2">
                {['All', 'Music', 'Tech', 'Social', 'Wedding'].map(cat => (
                    <button
                        key={cat}
                        onClick={(e) => { e.stopPropagation(); setFilterCategory(cat); }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg backdrop-blur-md transition-all whitespace-nowrap border ${
                            filterCategory === cat 
                                ? 'bg-slate-900 text-white border-slate-900' 
                                : 'bg-white/90 text-slate-600 border-white/20 hover:bg-white'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
           </div>

           {/* Glassmorphic Map Controls */}
           <div className="absolute top-6 right-6 z-30 flex flex-col gap-3">
              {/* Type Toggle */}
              <div className="flex bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-1.5">
                <button
                    onClick={(e) => { e.stopPropagation(); setMapType('standard'); }}
                    className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${mapType === 'standard' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <MapIcon size={14} /> Default
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); setMapType('satellite'); }}
                    className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${mapType === 'satellite' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <Globe size={14} /> Satellite
                </button>
              </div>
           </div>
           
           {/* Zoom Controls & Location Button */}
           <div className="absolute bottom-8 right-8 z-30 flex flex-col gap-2">
                <div className="flex flex-col bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 overflow-hidden">
                    <button 
                        onClick={(e) => { e.stopPropagation(); handleZoom(0.5); }}
                        className="w-12 h-12 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-primary transition active:bg-slate-200"
                        title="Zoom In"
                    >
                        <Plus size={20} />
                    </button>
                    <div className="h-px bg-slate-200 w-full"></div>
                    <button 
                        onClick={(e) => { e.stopPropagation(); handleZoom(-0.5); }}
                        className="w-12 h-12 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-primary transition active:bg-slate-200"
                        title="Zoom Out"
                    >
                        <Minus size={20} />
                    </button>
                </div>
                
                <button 
                    onClick={(e) => { e.stopPropagation(); resetView(); }}
                    className="w-12 h-12 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:scale-110 transition active:scale-95"
                    title="Reset View"
                >
                    <RotateCcw size={18} />
                </button>
                
                {/* Center on Location Button */}
                <button 
                    onClick={(e) => { e.stopPropagation(); centerOnLocation(); }}
                    className={`w-12 h-12 rounded-2xl shadow-xl flex items-center justify-center font-bold transition hover:scale-110 active:scale-95 border border-white/20 ${
                        locationStatus === 'found' ? 'bg-blue-500 text-white shadow-blue-500/30' : 
                        locationStatus === 'locating' ? 'bg-white/90 text-blue-500 animate-pulse' :
                        'bg-white/90 backdrop-blur-xl text-slate-600'
                    }`}
                    title="Center on My Location"
                >
                    <Crosshair size={20} className={locationStatus === 'locating' ? 'animate-spin' : ''} />
                </button>
           </div>
           
           {/* Interactive Map Layer Container */}
           <div 
             className="absolute inset-0 w-full h-full origin-center ease-out will-change-transform"
             style={{ 
                 transform: `translate(${viewState.x}px, ${viewState.y}px) scale(${viewState.scale})`,
                 transitionDuration: isDragging ? '0ms' : '300ms',
                 transitionProperty: 'transform'
             }}
           >
              {/* Standard Map Image */}
              <div 
                 className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${mapType === 'standard' ? 'opacity-100' : 'opacity-0'}`}
              >
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg" 
                    alt="World Map" 
                    className="w-full h-full object-fill opacity-40 mix-blend-multiply pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-30 pointer-events-none"></div>
              </div>

              {/* Satellite Map Image */}
              <div 
                 className={`absolute inset-0 w-full h-full bg-[#0f172a] transition-opacity duration-700 ${mapType === 'satellite' ? 'opacity-100' : 'opacity-0'}`}
              >
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Land_ocean_ice_2048.jpg/2048px-Land_ocean_ice_2048.jpg" 
                    alt="Satellite View" 
                    className="w-full h-full object-fill opacity-80 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-blue-900/20 mix-blend-overlay pointer-events-none"></div>
              </div>

              {/* Markers & Clusters Layer */}
              <div className="absolute inset-0">
                 {clusters.map((item) => {
                    // Calculate position
                    let top = 50; 
                    let left = 50;

                    // Standard equirectangular projection
                    // Lat: 90 (Top 0%) to -90 (Bottom 100%)
                    top = ((90 - item.lat) / 180) * 100;
                    // Lng: -180 (Left 0%) to 180 (Right 100%)
                    left = ((item.lng + 180) / 360) * 100;
                    
                    // Clamp
                    top = Math.max(5, Math.min(95, top));
                    left = Math.max(2, Math.min(98, left));

                    // --- Cluster Render ---
                    if ('count' in item) {
                        return (
                            <div 
                                key={item.id}
                                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 hover:z-40 transition-all duration-300"
                                style={{ top: `${top}%`, left: `${left}%` }}
                                onClick={(e) => { e.stopPropagation(); centerOnCluster(item.lat, item.lng); }}
                            >
                                {/* Refined Cluster Visual */}
                                <div 
                                    className="bg-primary text-white rounded-full flex items-center justify-center font-bold shadow-xl border-4 border-white backdrop-blur-sm hover:scale-110 hover:bg-indigo-700 transition-all duration-300 ring-4 ring-primary/20"
                                    style={{ 
                                        width: `${40 / Math.sqrt(viewState.scale)}px`, 
                                        height: `${40 / Math.sqrt(viewState.scale)}px`,
                                        fontSize: `${14 / Math.sqrt(viewState.scale)}px`,
                                        minWidth: '36px', minHeight: '36px' // Clamp min size
                                    }}
                                >
                                    {item.count}
                                </div>
                            </div>
                        );
                    }

                    // --- Single Event Marker Render ---
                    const event = item.event!;
                    const isSelected = selectedEventId === event.id;
                    const categoryColor = getCategoryColor(event.category);
                    
                    return (
                        <div 
                        key={event.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group/marker z-10"
                        style={{ top: `${top}%`, left: `${left}%`, zIndex: isSelected ? 100 : 20 }}
                        onClick={(e) => { e.stopPropagation(); setSelectedEventId(isSelected ? null : event.id); }}
                        >
                            {/* Marker Container - inverse scale to keep icon size consistent */}
                            <div 
                                className="relative transition-all duration-300"
                                style={{ transform: `scale(${1 / Math.sqrt(viewState.scale)})` }}
                            >
                                {/* The Pin */}
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-xl border-4 border-white transform transition-all duration-300 ${
                                    isSelected ? 'scale-125 -translate-y-4' : 'hover:scale-110 hover:-translate-y-2'
                                } ${categoryColor} text-white`}>
                                    {getCategoryIcon(event.category)}
                                </div>
                                
                                {/* Pulse Effect */}
                                {!isSelected && (
                                    <div className={`absolute inset-0 -z-10 rounded-full animate-ping opacity-40 ${categoryColor}`}></div>
                                )}
                                
                                {/* Label (Only visible on hover or selection) */}
                                <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1 bg-slate-900 text-white text-[10px] font-bold rounded-lg whitespace-nowrap opacity-0 group-hover/marker:opacity-100 transition-opacity pointer-events-none shadow-lg ${isSelected ? 'hidden' : ''}`}>
                                    {event.title}
                                </div>
                            </div>

                            {/* Popup Card - Scales with map but clamped */}
                            {isSelected && (
                                <div 
                                    className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-6 w-72 bg-white rounded-[1.5rem] shadow-2xl border border-slate-100 p-4 z-50 animate-fade-in-up origin-bottom"
                                    style={{ transform: `translateX(-50%) scale(${1 / Math.max(1, viewState.scale * 0.8)})` }}
                                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking card content
                                >
                                    <div className="h-32 rounded-2xl overflow-hidden mb-4 relative bg-slate-100 group-card">
                                        <img src={event.imageUrl} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="" />
                                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold shadow-sm uppercase tracking-wide text-slate-800">
                                            {event.category}
                                        </div>
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-lg mb-1 leading-tight line-clamp-1">{event.title}</h4>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-4 font-medium">
                                        <Calendar size={12} className="text-primary" /> {new Date(event.date).toLocaleDateString()}
                                        <span>•</span>
                                        <span className="text-slate-900 font-bold">{event.price || 'Free'}</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-2">
                                        <Link 
                                            to={`/event/${event.id}`} 
                                            className="block w-full text-center bg-slate-900 text-white py-3 rounded-xl text-xs font-bold hover:bg-primary transition shadow-lg hover:shadow-indigo-500/20 active:scale-95"
                                        >
                                            View Details
                                        </Link>
                                        <button 
                                            onClick={() => showInList(event.id)}
                                            className="block w-full text-center border border-slate-200 text-slate-600 py-3 rounded-xl text-xs font-bold hover:bg-slate-50 transition active:scale-95 flex items-center justify-center gap-1"
                                        >
                                            <List size={12} /> Show in List
                                        </button>
                                    </div>
                                    
                                    {/* Arrow */}
                                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-b border-r border-slate-100"></div>
                                </div>
                            )}
                        </div>
                    );
                 })}
                 
                 {/* User Location */}
                 {userLocation && (
                    <div 
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                    style={{ 
                        // Map user location just like events
                        top: `${((90 - userLocation.lat) / 180) * 100}%`, 
                        left: `${((userLocation.lng + 180) / 360) * 100}%`,
                    }} 
                    >
                        <div style={{ transform: `scale(${1 / Math.sqrt(viewState.scale)})` }}>
                            <div className="w-6 h-6 bg-blue-500 rounded-full border-4 border-white shadow-xl animate-pulse ring-4 ring-blue-500/30"></div>
                            {/* Radar Effect */}
                            <div className="absolute inset-0 -z-10 rounded-full bg-blue-500/20 animate-ping" style={{ animationDuration: '3s' }}></div>
                        </div>
                    </div>
                 )}
              </div>
           </div>
           
           {/* Hint Overlay */}
           {viewState.scale === 1 && (
               <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full text-xs font-medium text-slate-500 shadow-sm pointer-events-none flex items-center gap-2">
                   <Move size={12} /> Drag to pan • Scroll to zoom
               </div>
           )}
        </div>
      )}

      {/* Edit Modal */}
      {editingEvent && (
        <EditEventModal
            event={editingEvent}
            isOpen={!!editingEvent}
            onClose={() => setEditingEvent(null)}
            onSave={handleEditSave}
        />
      )}
    </div>
  );
};

export default EventDiscovery;