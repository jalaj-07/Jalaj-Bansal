import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CheckCircle, Loader2, AlertTriangle, Calendar, Plus, Trash2, X, Clock, TrendingUp } from 'lucide-react';
import { Backend } from '../services/backend';
import VendorMetrics from './VendorMetrics';
import { useToast } from './ToastContext';

const VendorDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const { addToast } = useToast();
  
  // Availability Modal State
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [dateInput, setDateInput] = useState('');
  const [savingAvailability, setSavingAvailability] = useState(false);

  // Confirmation Modal State
  const [confirmAction, setConfirmAction] = useState<{ id: number, type: 'accepted' | 'declined', clientName: string } | null>(null);

  useEffect(() => {
    // Initial Fetch
    const fetchData = async () => {
       try {
         const dashboardData = await Backend.API.getVendorDashboard();
         setData(dashboardData);
         if (dashboardData.availability) {
             setBlockedDates(dashboardData.availability);
         }
         setLoading(false);
       } catch (error) {
         console.error("Failed to fetch vendor data", error);
         setLoading(false);
       }
    };
    fetchData();

    // Realtime Subscription
    const unsubscribe = Backend.API.subscribe('VENDOR', (updatedData) => {
      setData(updatedData);
      if (updatedData.availability) {
          setBlockedDates(updatedData.availability);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const initiateResponse = (id: number, type: 'accepted' | 'declined', clientName: string) => {
    setConfirmAction({ id, type, clientName });
  };

  const handleConfirmResponse = async () => {
    if (!confirmAction) return;
    
    const { id, type } = confirmAction;
    setConfirmAction(null); // Close modal
    setProcessingId(id);

    try {
      await Backend.API.respondToBooking(id, type);
      addToast(type === 'accepted' ? 'Booking Accepted!' : 'Booking Declined', type === 'accepted' ? 'success' : 'info');
    } catch (error) {
      console.error("Error updating booking", error);
      addToast('Error updating booking', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleAddDate = () => {
    if (dateInput && !blockedDates.includes(dateInput)) {
        setBlockedDates(prev => [...prev, dateInput].sort());
        setDateInput('');
    } else if (blockedDates.includes(dateInput)) {
        addToast('Date already blocked', 'info');
    }
  };

  const handleRemoveDate = (date: string) => {
      setBlockedDates(prev => prev.filter(d => d !== date));
  };

  const handleSaveAvailability = async () => {
      setSavingAvailability(true);
      try {
          await Backend.API.updateVendorAvailability(blockedDates);
          addToast('Availability updated successfully', 'success');
          setShowAvailabilityModal(false);
      } catch (err) {
          addToast('Failed to update availability', 'error');
      } finally {
          setSavingAvailability(false);
      }
  };

  if (loading) {
     return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  }

  if (!data) {
    return <div className="min-h-screen pt-24 text-center">Failed to load dashboard data.</div>;
  }

  return (
    <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Vendor Portal</h1>
          <p className="text-slate-500 mt-1">Manage your bookings and track performance.</p>
        </div>
        <button 
            onClick={() => setShowAvailabilityModal(true)}
            className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-primary transition shadow-md flex items-center gap-2 hover:scale-105"
        >
          <Calendar size={18} /> Availability
        </button>
      </div>

      {/* Metrics Section */}
      <VendorMetrics metrics={data.metrics} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Earnings Chart */}
        <div className="xl:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-8">
             <div>
                <h3 className="font-bold text-slate-900 text-xl flex items-center gap-2">
                    <TrendingUp className="text-pink-500" size={20} /> Weekly Earnings
                </h3>
                <p className="text-slate-400 text-sm">Income overview for the last 7 days</p>
             </div>
             <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">Live Data</span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.stats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12}} 
                  tickFormatter={(val) => `₹${val/1000}k`} 
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc', radius: 8}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)', padding: '12px'}}
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Income']}
                />
                <Bar 
                    dataKey="income" 
                    fill="#ec4899" 
                    radius={[6, 6, 6, 6]} 
                    barSize={48}
                    className="hover:opacity-80 transition-opacity cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* New Booking Requests List */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col h-full max-h-[500px]">
          <div className="flex justify-between items-center mb-6">
             <h3 className="font-bold text-slate-900 text-xl">Requests</h3>
             <span className="bg-slate-900 text-white text-xs font-bold px-3 py-1 rounded-full">{data.requests.length} Pending</span>
          </div>
          
          <div className="space-y-4 overflow-y-auto pr-2 flex-grow custom-scrollbar">
            {data.requests.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 opacity-60">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                   <CheckCircle size={32} className="text-slate-300" />
                </div>
                <p className="text-slate-500 font-medium">All caught up!</p>
                <p className="text-xs text-slate-400">No new booking requests at the moment.</p>
              </div>
            )}
            {data.requests.map((req: any) => (
              <div key={req.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/20 hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 font-bold shadow-sm">
                          {req.client.charAt(0)}
                      </div>
                      <div>
                          <h4 className="font-bold text-slate-900 text-sm leading-tight">{req.client}</h4>
                          <span className="text-xs text-slate-500 block mt-0.5">{req.event}</span>
                      </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900 bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-sm">{req.budget}</span>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-4 bg-white/50 p-2 rounded-lg border border-slate-100/50">
                    <Clock size={14} className="text-primary" /> 
                    Requested date: <span className="font-medium text-slate-700">{req.date}</span>
                </div>
                
                {processingId === req.id ? (
                   <div className="flex justify-center py-2">
                      <Loader2 className="animate-spin text-primary w-5 h-5" />
                   </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 opacity-90 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => initiateResponse(req.id, 'accepted', req.client)}
                      className="py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-green-600 transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => initiateResponse(req.id, 'declined', req.client)}
                      className="py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity" onClick={() => setConfirmAction(null)}></div>
          <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-fade-in-up transform scale-100 transition-all border border-slate-100">
             <div className="flex flex-col items-center text-center mb-8">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-xl ${confirmAction.type === 'accepted' ? 'bg-green-100 text-green-600 shadow-green-500/20' : 'bg-red-100 text-red-600 shadow-red-500/20'}`}>
                   {confirmAction.type === 'accepted' ? <CheckCircle size={40} /> : <AlertTriangle size={40} />}
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 mb-2">
                  {confirmAction.type === 'accepted' ? 'Confirm Acceptance' : 'Decline Request?'}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                   Are you sure you want to {confirmAction.type === 'accepted' ? 'accept' : 'decline'} the booking for <br/><span className="font-bold text-slate-900 text-base">{confirmAction.clientName}</span>?
                </p>
             </div>
             
             <div className="flex flex-col gap-3">
                <button 
                  onClick={handleConfirmResponse}
                  className={`w-full py-4 text-white rounded-xl font-bold shadow-lg transition transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 ${
                    confirmAction.type === 'accepted' ? 'bg-green-600 hover:bg-green-500 shadow-green-600/30' : 'bg-red-600 hover:bg-red-500 shadow-red-600/30'
                  }`}
                >
                  {confirmAction.type === 'accepted' ? 'Yes, Accept Booking' : 'Yes, Decline Request'}
                </button>
                <button 
                  onClick={() => setConfirmAction(null)}
                  className="w-full py-4 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Availability Modal */}
      {showAvailabilityModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowAvailabilityModal(false)}></div>
              <div className="bg-white rounded-3xl w-full max-w-lg relative z-10 shadow-2xl animate-fade-in-up">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                          <Calendar size={20} className="text-primary" /> Manage Availability
                      </h3>
                      <button onClick={() => setShowAvailabilityModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="p-6">
                      <p className="text-sm text-slate-500 mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100 text-blue-700">
                          Block dates when you are fully booked. These dates will be disabled on your public calendar.
                      </p>
                      
                      <div className="flex gap-3 mb-8">
                          <div className="relative flex-1">
                            <input 
                                type="date" 
                                value={dateInput}
                                onChange={(e) => setDateInput(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none font-medium text-slate-700"
                            />
                          </div>
                          <button 
                              onClick={handleAddDate}
                              className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-primary transition flex items-center justify-center shadow-lg shadow-indigo-500/20"
                          >
                              <Plus size={20} /> <span className="ml-2 hidden sm:inline">Add</span>
                          </button>
                      </div>

                      <div className="mb-6">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3 flex items-center justify-between">
                              Blocked Dates <span>{blockedDates.length}</span>
                          </h4>
                          <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                              {blockedDates.length === 0 && <p className="text-sm text-slate-400 italic text-center py-4">No dates blocked yet.</p>}
                              {blockedDates.map((date) => (
                                  <div key={date} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-red-200 transition-colors group">
                                      <span className="font-bold text-slate-700">{new Date(date).toLocaleDateString(undefined, {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}</span>
                                      <button onClick={() => handleRemoveDate(date)} className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition">
                                          <Trash2 size={16} />
                                      </button>
                                  </div>
                              ))}
                          </div>
                      </div>

                      <div className="flex justify-end pt-4 border-t border-slate-100">
                          <button 
                              onClick={handleSaveAvailability}
                              disabled={savingAvailability}
                              className="bg-slate-900 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-primary transition shadow-lg hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-70 disabled:hover:translate-y-0"
                          >
                              {savingAvailability ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                              Save Changes
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default VendorDashboard;