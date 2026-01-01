import React, { useEffect, useState } from 'react';
import { Layout, Calendar, AlertCircle, CheckCircle2, MoreHorizontal, Plus, Loader2, X, Kanban, ArrowRight } from 'lucide-react';
import { Backend } from '../services/backend';
import { useNavigate } from 'react-router-dom';

const PlannerDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'kanban'>('overview');
  const navigate = useNavigate();
  
  // New Project Form State
  const [newProject, setNewProject] = useState({ name: '', client: '', date: '' });
  const [creating, setCreating] = useState(false);

  // Kanban State
  const [kanbanTasks, setKanbanTasks] = useState([
    { id: 't1', title: 'Finalize Venue Contract', project: 'Summer Gala', status: 'todo', priority: 'high' },
    { id: 't2', title: 'Tasting Session Menu', project: 'Golden Jubilee', status: 'in-progress', priority: 'medium' },
    { id: 't3', title: 'Send Deposit to DJ', project: 'Summer Gala', status: 'done', priority: 'high' },
    { id: 't4', title: 'Draft Floor Plan', project: 'Tech Launch', status: 'todo', priority: 'low' },
  ]);

  useEffect(() => {
    // Initial Fetch
    const fetchData = async () => {
      const dashboardData = await Backend.API.getPlannerDashboard();
      setData(dashboardData);
      setLoading(false);
    };
    fetchData();

    // Realtime Subscription
    const unsubscribe = Backend.API.subscribe('PLANNER', (updatedData) => {
      setData(updatedData);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await Backend.API.createProject(newProject);
      setShowNewProjectModal(false);
      setNewProject({ name: '', client: '', date: '' });
      // Data updates via subscription
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const moveTask = (taskId: string, newStatus: string) => {
    setKanbanTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  if (loading || !data) {
     return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  }

  // Safe images for vendor sidebar
  const VENDOR_THUMBS = [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=100&q=80',
      'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=100&q=80',
      'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=100&q=80'
  ];

  return (
    <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto space-y-8 animate-fade-in-up relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Planner Workspace</h1>
          <p className="text-slate-500 mt-1">Managing <span className="font-bold text-slate-900">{data.projects.length} active projects</span>.</p>
        </div>
        <div className="flex gap-3">
            <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm flex">
                <button 
                    onClick={() => setActiveTab('overview')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                >
                    Overview
                </button>
                <button 
                    onClick={() => setActiveTab('kanban')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'kanban' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                >
                    <Kanban size={16} /> Board
                </button>
            </div>
            <button 
            onClick={() => setShowNewProjectModal(true)}
            className="bg-primary text-white px-5 py-2 rounded-xl font-medium hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30 flex items-center gap-2 active:scale-95"
            >
            <Plus size={18} /> New Project
            </button>
        </div>
      </div>

      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-up">
            {/* Project List */}
            <div className="lg:col-span-2 space-y-4">
            {data.projects.length === 0 && (
                <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-300">
                    <p className="text-slate-500">No active projects. Start a new one!</p>
                </div>
            )}
            {data.projects.map((project: any) => (
                <div key={project.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
                    <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-primary">
                            <Layout size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors">{project.name}</h3>
                            <p className="text-sm text-slate-500">{project.client} • Due {project.date}</p>
                        </div>
                    </div>
                    <button className="text-slate-400 hover:text-slate-600">
                        <MoreHorizontal size={20} />
                    </button>
                    </div>
                    
                    <div className="mb-4">
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-1000 ${
                            project.status === 'At Risk' ? 'bg-red-500' : 
                            project.status === 'Planning' ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${project.progress}%` }}
                        ></div>
                    </div>
                    </div>

                    <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        project.status === 'At Risk' ? 'bg-red-50 text-red-600 border-red-100' :
                        project.status === 'Planning' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' :
                        'bg-green-50 text-green-700 border-green-100'
                    }`}>
                        {project.status}
                    </span>
                    <div className="flex -space-x-2">
                        {[1,2,3].map(i => (
                            <img 
                            key={i} 
                            className="w-6 h-6 rounded-full border-2 border-white" 
                            src={`https://ui-avatars.com/api/?name=${project.client.substring(0,2)}+${i}&background=random`} 
                            alt="Collaborator" 
                            />
                        ))}
                    </div>
                    <span className="text-xs text-slate-400 ml-auto flex items-center gap-1">
                        <Calendar size={12} /> Updated recently
                    </span>
                    </div>
                </div>
            ))}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-3xl text-white shadow-xl">
                <h3 className="font-bold text-lg mb-4">Daily Digest</h3>
                <div className="space-y-4">
                    {data.alerts.map((alert: any) => (
                        <div key={alert.id} className="flex items-start gap-3">
                        {alert.type === 'warning' ? (
                            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                        ) : (
                            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div>
                            <p className="text-sm font-medium">{alert.text}</p>
                            <span className="text-xs text-slate-400">{alert.time}</span>
                        </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4">Vendor Network</h3>
                <div className="space-y-3">
                    {['Focus Photography', 'Dreamy Decors', 'Elegant Eats'].map((vendor, i) => (
                        <div 
                            key={i} 
                            onClick={() => navigate('/marketplace')}
                            className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition cursor-pointer"
                        >
                        <img src={VENDOR_THUMBS[i % VENDOR_THUMBS.length]} className="w-10 h-10 rounded-lg object-cover" alt={vendor} />
                        <div>
                            <p className="text-sm font-bold text-slate-900">{vendor}</p>
                            <p className="text-xs text-slate-500">Available</p>
                        </div>
                        </div>
                    ))}
                </div>
                <button 
                    onClick={() => navigate('/marketplace')}
                    className="w-full mt-4 text-sm text-primary font-medium hover:underline text-left"
                >
                    Browse Marketplace →
                </button>
            </div>
            </div>
        </div>
      ) : (
        <div className="flex gap-6 overflow-x-auto pb-6 animate-fade-in-up">
            {['todo', 'in-progress', 'done'].map((status) => (
                <div key={status} className="min-w-[320px] flex-1">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <h3 className="font-bold text-slate-900 capitalize text-lg">
                            {status.replace('-', ' ')}
                        </h3>
                        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-full text-xs font-bold">
                            {kanbanTasks.filter(t => t.status === status).length}
                        </span>
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-3xl min-h-[500px] border border-slate-100/50 space-y-3">
                        {kanbanTasks.filter(t => t.status === status).map(task => (
                            <div key={task.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 group hover:shadow-md transition">
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                                        task.priority === 'high' ? 'bg-red-50 text-red-600' :
                                        task.priority === 'medium' ? 'bg-orange-50 text-orange-600' :
                                        'bg-blue-50 text-blue-600'
                                    }`}>
                                        {task.priority}
                                    </span>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {status !== 'todo' && (
                                            <button onClick={() => moveTask(task.id, status === 'done' ? 'in-progress' : 'todo')} className="p-1 hover:bg-slate-100 rounded"><ArrowRight size={14} className="rotate-180"/></button>
                                        )}
                                        {status !== 'done' && (
                                            <button onClick={() => moveTask(task.id, status === 'todo' ? 'in-progress' : 'done')} className="p-1 hover:bg-slate-100 rounded"><ArrowRight size={14} /></button>
                                        )}
                                    </div>
                                </div>
                                <h4 className="font-bold text-slate-800 text-sm mb-1">{task.title}</h4>
                                <p className="text-xs text-slate-400 mb-3">{task.project}</p>
                                <div className="flex -space-x-2">
                                    <img className="w-6 h-6 rounded-full border-2 border-white" src="https://ui-avatars.com/api/?name=User+1&background=random" alt="" />
                                </div>
                            </div>
                        ))}
                         <button className="w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold text-sm hover:border-primary hover:text-primary transition flex items-center justify-center gap-2">
                            <Plus size={16} /> Add Task
                         </button>
                    </div>
                </div>
            ))}
        </div>
      )}

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowNewProjectModal(false)}></div>
           <div className="bg-white rounded-3xl p-8 w-full max-w-md relative z-10 shadow-2xl animate-fade-in-up">
              <button 
                onClick={() => setShowNewProjectModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Start New Project</h2>
              <form onSubmit={handleCreateProject} className="space-y-4">
                 <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Project Name</label>
                    <input 
                      required
                      type="text" 
                      value={newProject.name}
                      onChange={e => setNewProject({...newProject, name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      placeholder="e.g. Summer Gala 2024"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Client Name</label>
                    <input 
                      required
                      type="text" 
                      value={newProject.client}
                      onChange={e => setNewProject({...newProject, client: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      placeholder="e.g. Acme Corp"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Deadline</label>
                    <input 
                      required
                      type="date" 
                      value={newProject.date}
                      onChange={e => setNewProject({...newProject, date: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    />
                 </div>
                 
                 <button 
                   type="submit" 
                   disabled={creating}
                   className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-primary transition shadow-lg mt-4 flex justify-center"
                 >
                   {creating ? <Loader2 className="animate-spin" /> : 'Create Project'}
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default PlannerDashboard;