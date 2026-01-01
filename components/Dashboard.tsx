import React, { useEffect, useState } from 'react';
import { Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts';
import { CheckCircle, Clock, Video, FileText, TrendingUp, Users, IndianRupee, Activity, Loader2, Plus, Circle, Mic, MicOff, VideoOff, PhoneOff, MessageSquare, MoreVertical, Maximize2, Share, Search, Download, Filter, Mail, Edit2, Trash2, X } from 'lucide-react';
import { Backend } from '../services/backend';
import { useToast } from './ToastContext';

const Dashboard: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState<{id: number, text: string, time: string}[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const { addToast } = useToast();

  // Meeting State
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  // Guest List State
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [guestSearch, setGuestSearch] = useState('');
  
  const guests = [
      { id: 1, name: 'Sofia Davis', email: 'sofia@davis.com', status: 'Confirmed', table: 'Table 5', type: 'Family', avatar: 'https://ui-avatars.com/api/?name=Sofia+Davis&background=random' },
      { id: 2, name: 'Thomas Wilson', email: 'tom.wilson@email.com', status: 'Pending', table: '-', type: 'Friend', avatar: 'https://ui-avatars.com/api/?name=Thomas+Wilson&background=random' },
      { id: 3, name: 'Eleanor Pena', email: 'eleanor@work.com', status: 'Confirmed', table: 'Table 2', type: 'Colleague', avatar: 'https://ui-avatars.com/api/?name=Eleanor+Pena&background=random' },
      { id: 4, name: 'Robert Fox', email: 'r.fox@mail.com', status: 'Declined', table: '-', type: 'Family', avatar: 'https://ui-avatars.com/api/?name=Robert+Fox&background=random' },
      { id: 5, name: 'Cody Fisher', email: 'cody.f@email.com', status: 'Confirmed', table: 'Table 1', type: 'VIP', avatar: 'https://ui-avatars.com/api/?name=Cody+Fisher&background=random' },
      { id: 6, name: 'Bessie Cooper', email: 'bessie@cooper.com', status: 'Confirmed', table: 'Table 5', type: 'Family', avatar: 'https://ui-avatars.com/api/?name=Bessie+Cooper&background=random' },
      { id: 7, name: 'Wade Warren', email: 'wade@warren.com', status: 'Pending', table: '-', type: 'Friend', avatar: 'https://ui-avatars.com/api/?name=Wade+Warren&background=random' },
      { id: 8, name: 'Guy Hawkins', email: 'guy@hawkins.com', status: 'Confirmed', table: 'Table 2', type: 'Colleague', avatar: 'https://ui-avatars.com/api/?name=Guy+Hawkins&background=random' },
  ];

  const filteredGuests = guests.filter(g => 
      g.name.toLowerCase().includes(guestSearch.toLowerCase()) || 
      g.email.toLowerCase().includes(guestSearch.toLowerCase())
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dashboardData = await Backend.API.getClientDashboard();
        setData(dashboardData.metrics);
        setTasks(dashboardData.upcomingTasks);
        setLoading(false);
      } catch (e) {
        console.error("Failed to load dashboard", e);
      }
    };
    fetchData();

    // Real-time Simulation
    const interval = setInterval(() => {
       if (Math.random() > 0.8) {
        const actions = [
          'Sofia RSVP\'d to your event',
          'Vendor "Dreamy Decors" updated quote',
          'New message in "Wedding Planning" group',
          'Ticket #4920 scanned at entry'
        ];
        const newActivity = {
          id: Date.now(),
          text: actions[Math.floor(Math.random() * actions.length)],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setActivity(prev => [newActivity, ...prev].slice(0, 4));
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Call Timer
  useEffect(() => {
    let timer: any;
    if (showMeetingModal) {
      setCallDuration(0);
      timer = setInterval(() => setCallDuration(prev => prev + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [showMeetingModal]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setIsAddingTask(true);
    try {
        const newTask = await Backend.API.addTask(newTaskTitle);
        setTasks(prev => [newTask, ...prev]);
        setNewTaskTitle('');
        addToast('Task added to your checklist', 'success');
    } catch (err) {
        addToast('Failed to add task', 'error');
    } finally {
        setIsAddingTask(false);
    }
  };

  const toggleTaskStatus = (taskId: number) => {
      setTasks(prev => prev.map(t => {
          if (t.id === taskId) {
              const isCompleting = t.status !== 'Completed';
              if (isCompleting) addToast('Task completed!', 'success');
              return { ...t, status: isCompleting ? 'Completed' : 'Pending' };
          }
          return t;
      }));
  };

  const handleJoinCall = () => {
    addToast('Connecting to secure room...', 'info');
    setTimeout(() => {
        setShowMeetingModal(true);
    }, 1000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
     return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  }

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300 border-white/50">
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
        <Icon size={80} />
      </div>
      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-xl ${color} bg-opacity-10 flex items-center justify-center mb-4 text-${color.split('-')[1]}-600`}>
          <Icon className="w-6 h-6" />
        </div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto space-y-8 animate-fade-in-up">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Command Center</h1>
          <p className="text-slate-500 mt-1">Real-time overview of your "Golden Jubilee" event.</p>
        </div>
        <div className="flex gap-3">
            <span className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium animate-pulse-slow">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span> System Live
            </span>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Budget" value="₹24,50,000" icon={IndianRupee} color="text-emerald-500 bg-emerald-500" />
        <StatCard title="Confirmed Guests" value="184" icon={Users} color="text-blue-500 bg-blue-500" />
        <StatCard title="Pending Tasks" value={tasks.filter((t: any) => t.status !== 'Completed').length} icon={CheckCircle} color="text-orange-500 bg-orange-500" />
        <StatCard title="Engagement Rate" value="94%" icon={Activity} color="text-purple-500 bg-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Charts */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-6 rounded-3xl border-white/60">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" /> Budget Allocation & Usage
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)'}} 
                    cursor={{stroke: '#6366f1', strokeWidth: 1}}
                  />
                  <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {/* Quick Actions */}
             <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
                <div>
                   <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
                      <Video className="w-6 h-6 text-white" />
                   </div>
                   <h3 className="text-xl font-bold mb-1">Weekly Sync</h3>
                   <p className="text-indigo-100 text-sm">Join the planning room</p>
                </div>
                <button 
                    onClick={handleJoinCall}
                    className="mt-6 w-full py-3 bg-white text-indigo-700 rounded-xl font-bold hover:bg-indigo-50 transition active:scale-95 flex items-center justify-center gap-2"
                >
                   <Video size={18} /> Join Call Now
                </button>
             </div>

             <div className="glass-card rounded-3xl p-6 flex flex-col justify-between border-white/60">
                <div>
                   <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-2xl flex items-center justify-center mb-4">
                      <FileText className="w-6 h-6" />
                   </div>
                   <h3 className="text-xl font-bold text-slate-800 mb-1">Guest List</h3>
                   <p className="text-slate-500 text-sm">Manage RSVPs & Tables</p>
                </div>
                <button 
                  onClick={() => setShowGuestModal(true)}
                  className="mt-6 w-full py-3 border-2 border-slate-100 text-slate-600 rounded-xl font-bold hover:border-pink-200 hover:bg-pink-50 hover:text-pink-600 transition active:scale-95"
                >
                   View Details
                </button>
             </div>
          </div>
        </div>

        {/* Sidebar: Realtime Feed & Tasks */}
        <div className="space-y-8">
           {/* Realtime Activity */}
           <div className="glass-card p-6 rounded-3xl border-white/60">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <span className="relative flex h-3 w-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                 </span>
                 Live Feed
              </h3>
              <div className="space-y-4">
                 {activity.length === 0 && <p className="text-sm text-slate-400 italic">Waiting for updates...</p>}
                 {activity.map((act) => (
                    <div key={act.id} className="flex gap-3 items-start animate-fade-in-up">
                       <div className="mt-1 w-2 h-2 rounded-full bg-slate-300 flex-shrink-0"></div>
                       <div>
                          <p className="text-sm text-slate-700 leading-snug">{act.text}</p>
                          <span className="text-xs text-slate-400">{act.time}</span>
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* Tasks */}
           <div className="glass-card p-6 rounded-3xl border-white/60">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold text-slate-800">Checklist</h3>
                 <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded-lg text-slate-600">{tasks.filter((t: any) => t.status === 'Completed').length}/{tasks.length}</span>
              </div>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                 {tasks.map((task: any) => (
                    <div 
                        key={task.id} 
                        onClick={() => toggleTaskStatus(task.id)}
                        className="group flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition cursor-pointer border border-transparent hover:border-slate-100 select-none active:scale-98"
                    >
                       <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          task.status === 'Completed' ? 'bg-green-100 border-green-500 text-green-600' : 'border-slate-300 text-transparent group-hover:border-primary'
                       }`}>
                          {task.status === 'Completed' && <CheckCircle size={14} />}
                       </div>
                       <div className="flex-1">
                          <p className={`text-sm font-medium transition-all ${task.status === 'Completed' ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-800'}`}>
                             {task.title}
                          </p>
                          <p className="text-xs text-slate-400">{task.date}</p>
                       </div>
                    </div>
                 ))}
              </div>
              
              <form onSubmit={handleAddTask} className="mt-4 pt-4 border-t border-slate-100 relative">
                  <input 
                    type="text" 
                    placeholder="Add new task..." 
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all"
                  />
                  <button 
                    type="submit" 
                    disabled={isAddingTask}
                    className="absolute right-2 top-1/2 transform translate-y-[2px] -translate-y-1/2 p-1.5 bg-white text-primary rounded-lg shadow-sm hover:bg-slate-50 hover:text-indigo-700 transition"
                  >
                     {isAddingTask ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                  </button>
              </form>
           </div>
        </div>
      </div>

      {/* Meeting Room Modal */}
      {showMeetingModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black animate-fade-in-up">
           {/* Top Bar */}
           <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-4">
                 <div className="bg-white/10 p-2 rounded-lg backdrop-blur-md text-white">
                    <Video size={24} />
                 </div>
                 <div>
                    <h2 className="text-white font-bold text-lg leading-none">Weekly Sync</h2>
                    <p className="text-white/60 text-sm flex items-center gap-2">
                       <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                       {formatTime(callDuration)}
                    </p>
                 </div>
              </div>
              <div className="flex gap-2">
                 <button className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition backdrop-blur-md">
                    <Share size={20} />
                 </button>
                 <button className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition backdrop-blur-md">
                    <Users size={20} />
                 </button>
                 <button className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition backdrop-blur-md">
                    <MessageSquare size={20} />
                 </button>
              </div>
           </div>

           {/* Main Grid */}
           <div className="w-full h-full flex flex-col md:flex-row p-4 pt-24 pb-24 gap-4">
              {/* Main Speaker */}
              <div className="flex-1 relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
                 {!isVideoOff ? (
                    <img 
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=1000" 
                      alt="Speaker" 
                      className="w-full h-full object-cover"
                    />
                 ) : (
                    <div className="w-full h-full flex items-center justify-center">
                       <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white shadow-2xl">
                          YP
                       </div>
                    </div>
                 )}
                 
                 <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-white font-medium text-sm flex items-center gap-2">
                    {isMuted ? <MicOff size={14} className="text-red-400" /> : <Mic size={14} className="text-green-400" />}
                    Sarah Planner (Host)
                 </div>
              </div>

              {/* Participants Strip (Vertical on Desktop) */}
              <div className="flex md:flex-col gap-4 overflow-auto">
                 {[1,2,3].map(i => (
                    <div key={i} className="relative w-48 h-36 md:w-64 md:h-48 flex-shrink-0 bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-lg">
                       <img 
                         src={`https://images.unsplash.com/photo-${i === 1 ? '1560250097-0b93528c311a' : i === 2 ? '1519085360753-af0119f7cbe7' : '1500648767791-00dcc994a43e'}?auto=format&fit=crop&w=400&q=80`}
                         className="w-full h-full object-cover opacity-80"
                         alt="Participant"
                       />
                       <div className="absolute bottom-2 left-2 text-white text-xs font-medium bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
                          {i === 1 ? 'Vendor Rep' : i === 2 ? 'Venue Manager' : 'Tech Support'}
                       </div>
                       <div className="absolute top-2 right-2 p-1 bg-black/50 rounded-full">
                          <MicOff size={12} className="text-white" />
                       </div>
                    </div>
                 ))}
                 {/* Self View */}
                 <div className="relative w-48 h-36 md:w-64 md:h-48 flex-shrink-0 bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-lg flex items-center justify-center">
                    <p className="text-slate-500 text-sm font-medium">You</p>
                    <div className="absolute bottom-2 left-2 text-white text-xs font-medium bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
                       Me
                    </div>
                 </div>
              </div>
           </div>

           {/* Bottom Controls */}
           <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900/90 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-3xl flex items-center gap-6 shadow-2xl z-20">
              <button 
                 onClick={() => setIsMuted(!isMuted)}
                 className={`p-4 rounded-full transition-all ${isMuted ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                 {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
              </button>
              
              <button 
                 onClick={() => setIsVideoOff(!isVideoOff)}
                 className={`p-4 rounded-full transition-all ${isVideoOff ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                 {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
              </button>

              <button className="p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                 <Maximize2 size={24} />
              </button>

              <button className="p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                 <MoreVertical size={24} />
              </button>

              <button 
                 onClick={() => { setShowMeetingModal(false); addToast('Call Ended', 'info'); }}
                 className="px-8 py-4 rounded-full bg-red-600 text-white font-bold hover:bg-red-700 transition shadow-lg shadow-red-600/30 flex items-center gap-2 ml-4"
              >
                 <PhoneOff size={24} /> <span className="hidden sm:inline">End Call</span>
              </button>
           </div>
        </div>
      )}

      {/* Guest List Modal */}
      {showGuestModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowGuestModal(false)}></div>
            <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] relative z-10 shadow-2xl animate-fade-in-up overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Guest List Management</h2>
                        <p className="text-slate-500 text-sm flex gap-3 mt-1">
                            <span className="flex items-center gap-1"><Users size={14}/> {guests.length} Total</span>
                            <span className="flex items-center gap-1 text-green-600"><CheckCircle size={14}/> {guests.filter(g => g.status === 'Confirmed').length} Confirmed</span>
                        </p>
                    </div>
                    <button onClick={() => setShowGuestModal(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition"><X size={24} /></button>
                </div>
                
                {/* Controls */}
                <div className="p-6 flex flex-col md:flex-row gap-4 justify-between items-center border-b border-slate-50">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search by name or email..." 
                            value={guestSearch}
                            onChange={(e) => setGuestSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all"
                        />
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                        <button className="flex items-center gap-2 px-5 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition">
                            <Filter size={18} /> Filter
                        </button>
                        <button className="flex items-center gap-2 px-5 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition">
                            <Download size={18} /> Export
                        </button>
                        <button className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-primary transition shadow-lg shadow-indigo-500/20 ml-auto md:ml-0">
                            <Plus size={18} /> Add Guest
                        </button>
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto bg-white">
                    <table className="w-full">
                        <thead className="text-left text-xs font-bold text-slate-400 uppercase tracking-wide bg-slate-50 sticky top-0 z-10">
                            <tr>
                                <th className="py-4 pl-6 pr-4">Guest</th>
                                <th className="py-4 px-4">Status</th>
                                <th className="py-4 px-4">Group</th>
                                <th className="py-4 px-4">Seating</th>
                                <th className="py-4 px-4 text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredGuests.map((guest) => (
                                <tr key={guest.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="py-4 pl-6 pr-4">
                                        <div className="flex items-center gap-3">
                                            <img src={guest.avatar} alt={guest.name} className="w-10 h-10 rounded-full border border-slate-100" />
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm">{guest.name}</p>
                                                <p className="text-xs text-slate-400">{guest.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                            guest.status === 'Confirmed' ? 'bg-green-100 text-green-700' :
                                            guest.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                            {guest.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className="text-sm font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">{guest.type}</span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <div className={`w-2 h-2 rounded-full ${guest.table === '-' ? 'bg-slate-300' : 'bg-primary'}`}></div>
                                            {guest.table === '-' ? 'Unassigned' : guest.table}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-right pr-6">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 text-slate-400 hover:text-primary hover:bg-indigo-50 rounded-lg transition" title="Message">
                                                <Mail size={16} />
                                            </button>
                                            <button className="p-2 text-slate-400 hover:text-primary hover:bg-indigo-50 rounded-lg transition" title="Edit">
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition" title="Remove">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredGuests.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-slate-500 font-medium">No guests found matching your search.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;