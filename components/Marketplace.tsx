import React, { useState, useEffect } from 'react';
import { Vendor, UserRole } from '../types';
import { Star, ShieldCheck, DollarSign, Filter, ChevronDown, CheckCircle, Loader2, X, MapPin, Globe, Phone, Mail, Image } from 'lucide-react';
import { useToast } from './ToastContext';
import { Backend } from '../services/backend';
import { useNavigate } from 'react-router-dom';

const Marketplace: React.FC = () => {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter State
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null);
  
  // Interaction State
  const [contactingId, setContactingId] = useState<string | null>(null);
  const [contactedVendors, setContactedVendors] = useState<Set<string>>(new Set());
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null); // For Modal

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const vendorList = await Backend.API.getVendors();
        setVendors(vendorList);
      } catch (e) {
        console.error("Failed to load vendors", e);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, []);

  const handleContact = (e: React.MouseEvent, id: string, name: string) => {
      e.stopPropagation(); // Prevent modal opening if contact button clicked
      if (contactedVendors.has(id)) return;
      
      setContactingId(id);
      setTimeout(() => {
          setContactingId(null);
          setContactedVendors(prev => new Set(prev).add(id));
          addToast(`Inquiry sent to ${name}!`, 'success');
      }, 1500);
  };

  const handlePortfolioClick = (e: React.MouseEvent, vendor: Vendor) => {
      e.stopPropagation();
      setSelectedVendor(vendor);
  };

  // Filter Logic
  const filteredVendors = vendors.filter(v => {
      if (selectedCategory !== 'All' && v.category !== selectedCategory) return false;
      if (selectedPrice && v.priceRange !== selectedPrice) return false;
      return true;
  });

  if (loading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  }

  // Portfolio images - hardcoded safe list for demo
  const PORTFOLIO_IMAGES = [
      'https://images.unsplash.com/photo-1519225421980-715cb0202128?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1554048612-387768052bf7?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc330e7?auto=format&fit=crop&w=500&q=80'
  ];

  return (
    <div className="pt-24 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in-up">
        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">The Eventide Network</span>
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">Find World-Class Vendors</h1>
        <p className="text-xl text-slate-500">
          Connect with verified professionals. From <span className="text-slate-900 font-semibold">Guided Planning</span> to <span className="text-slate-900 font-semibold">DIY</span> execution.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <div className="lg:col-span-3">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm sticky top-24 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4" /> Filters
              </h3>
              <button 
                onClick={() => { setSelectedCategory('All'); setSelectedPrice(null); }}
                className="text-xs text-primary font-medium cursor-pointer hover:underline"
              >
                Reset
              </button>
            </div>
            
            <div className="space-y-8">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Service Type</label>
                <div className="space-y-3">
                  {['All', 'Planners', 'Catering', 'Photography', 'Decoration', 'Venues', 'Music'].map((type) => (
                    <label key={type} className="flex items-center space-x-3 cursor-pointer group">
                      <div className="relative flex items-center">
                        <input 
                            type="radio" 
                            name="category"
                            checked={selectedCategory === type}
                            onChange={() => setSelectedCategory(type)}
                            className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded-full checked:bg-primary checked:border-primary transition-colors"
                        />
                        <div className="absolute w-2.5 h-2.5 bg-white rounded-full left-1.5 opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity"></div>
                      </div>
                      <span className={`text-sm group-hover:text-slate-900 transition-colors ${selectedCategory === type ? 'font-bold text-slate-900' : 'text-slate-600'}`}>{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Price Range</label>
                <div className="grid grid-cols-4 gap-2">
                  {['₹', '₹₹', '₹₹₹', '₹₹₹₹'].map(price => (
                     <button 
                        key={price} 
                        onClick={() => setSelectedPrice(selectedPrice === price ? null : price)}
                        className={`px-1 py-2 border rounded-lg text-sm font-medium transition focus:ring-2 focus:ring-primary focus:ring-opacity-50 ${
                            selectedPrice === price 
                                ? 'bg-primary text-white border-primary' 
                                : 'border-slate-200 text-slate-500 hover:border-primary hover:text-primary'
                        }`}
                     >
                       {price}
                     </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Listings */}
        <div className="lg:col-span-9">
          <div className="flex justify-between items-center mb-6 animate-fade-in-up">
            <p className="text-slate-500">Showing <span className="font-bold text-slate-900">{filteredVendors.length}</span> top rated professionals</p>
            <button className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
              Sort by: Recommended <ChevronDown size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredVendors.map((vendor, index) => (
              <div 
                key={vendor.id} 
                onClick={() => setSelectedVendor(vendor)}
                className="group bg-white rounded-3xl p-3 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 animate-fade-in-up cursor-pointer"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative h-56 overflow-hidden rounded-2xl">
                  <img src={vendor.imageUrl} alt={vendor.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-slate-800 flex items-center gap-1 shadow-sm">
                    <Star size={12} className="fill-yellow-400 text-yellow-400" /> {vendor.rating}
                  </div>
                  {vendor.verified && (
                    <div className="absolute bottom-3 left-3 bg-blue-600/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-white flex items-center gap-1 shadow-sm">
                      <ShieldCheck size={12} /> Verified Pro
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-1">
                     <h3 className="font-bold text-xl text-slate-900 group-hover:text-primary transition-colors">{vendor.name}</h3>
                  </div>
                  <p className="text-sm text-slate-500 font-medium mb-4">{vendor.category} • <span className="text-slate-400">{vendor.priceRange}</span></p>
                  
                  <div className="flex gap-3">
                    <button 
                        onClick={(e) => handlePortfolioClick(e, vendor)}
                        className="flex-1 py-2.5 bg-slate-50 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-100 transition active:scale-95"
                    >
                      Portfolio
                    </button>
                    <button 
                      onClick={(e) => handleContact(e, vendor.id, vendor.name)}
                      disabled={contactedVendors.has(vendor.id) || contactingId === vendor.id}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition shadow-md flex items-center justify-center gap-2 active:scale-95 disabled:scale-100 ${
                        contactedVendors.has(vendor.id) 
                          ? 'bg-green-100 text-green-700 shadow-none cursor-default' 
                          : 'bg-slate-900 text-white hover:bg-primary'
                      }`}
                    >
                      {contactingId === vendor.id ? <Loader2 size={16} className="animate-spin" /> : 
                       contactedVendors.has(vendor.id) ? <><CheckCircle size={16} /> Sent</> : 'Contact'}
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* CTA Card */}
            <div className="bg-gradient-to-br from-secondary to-pink-600 rounded-3xl p-8 text-white flex flex-col justify-center items-center text-center relative overflow-hidden group animate-fade-in-up">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-3">Join as a Vendor</h3>
                <p className="mb-8 text-pink-100 text-sm leading-relaxed max-w-xs mx-auto">Boost your business visibility and manage bookings effortlessly with Eventide Pro.</p>
                <button 
                  onClick={() => navigate('/login', { state: { role: UserRole.VENDOR, mode: 'signup' } })} 
                  className="bg-white text-pink-600 px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform shadow-xl"
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vendor Portfolio Modal */}
      {selectedVendor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedVendor(null)}></div>
              <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative z-10 shadow-2xl animate-fade-in-up">
                  {/* Close Button */}
                  <button 
                      onClick={() => setSelectedVendor(null)}
                      className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-md rounded-full text-slate-500 hover:text-slate-900 hover:bg-white transition z-20 shadow-sm"
                  >
                      <X size={24} />
                  </button>

                  {/* Hero Header */}
                  <div className="h-64 relative">
                      <img src={selectedVendor.imageUrl} alt={selectedVendor.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                      <div className="absolute bottom-6 left-6 text-white">
                          <h2 className="text-3xl font-extrabold mb-2">{selectedVendor.name}</h2>
                          <div className="flex items-center gap-4 text-sm font-medium opacity-90">
                              <span className="bg-primary px-2 py-0.5 rounded text-white font-bold uppercase text-xs tracking-wide">{selectedVendor.category}</span>
                              <span className="flex items-center gap-1"><MapPin size={16} /> Bangalore, India</span>
                              <span className="flex items-center gap-1"><Star size={16} className="text-yellow-400 fill-yellow-400" /> {selectedVendor.rating} (128 Reviews)</span>
                          </div>
                      </div>
                  </div>

                  <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                      {/* Left: About & Portfolio */}
                      <div className="md:col-span-2 space-y-8">
                          <section>
                              <h3 className="text-xl font-bold text-slate-900 mb-3">About</h3>
                              <p className="text-slate-600 leading-relaxed">
                                  We are dedicated to making your special day unforgettable. With over 5 years of experience in the industry, {selectedVendor.name} brings creativity, passion, and attention to detail to every project. Whether it's an intimate gathering or a grand celebration, we tailor our services to your unique vision.
                              </p>
                          </section>

                          <section>
                              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                                  <Image size={20} /> Portfolio
                              </h3>
                              <div className="grid grid-cols-2 gap-4">
                                  {PORTFOLIO_IMAGES.map((url, i) => (
                                      <div key={i} className="rounded-xl overflow-hidden h-48 group relative">
                                          <img 
                                              src={url} 
                                              alt={`Portfolio item ${i}`} 
                                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                          />
                                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                      </div>
                                  ))}
                              </div>
                          </section>

                          <section>
                              <h3 className="text-xl font-bold text-slate-900 mb-4">Client Reviews</h3>
                              <div className="space-y-4">
                                  {[1, 2].map((i) => (
                                      <div key={i} className="bg-slate-50 p-4 rounded-xl">
                                          <div className="flex items-center gap-2 mb-2">
                                              <div className="flex text-yellow-400">
                                                  {[...Array(5)].map((_, idx) => <Star key={idx} size={14} className="fill-current" />)}
                                              </div>
                                              <span className="font-bold text-sm text-slate-900">Amazing Experience!</span>
                                          </div>
                                          <p className="text-sm text-slate-600">"Absolutely loved working with them. Professional, timely, and the results were beyond our expectations."</p>
                                          <p className="text-xs text-slate-400 mt-2">- Happy Client {i}</p>
                                      </div>
                                  ))}
                              </div>
                          </section>
                      </div>

                      {/* Right: Contact & Info */}
                      <div className="space-y-6">
                          <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm sticky top-0">
                               <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-50">
                                   <span className="text-slate-500 font-medium">Starting from</span>
                                   <span className="text-2xl font-bold text-slate-900">{selectedVendor.priceRange === '₹' ? '₹10,000' : selectedVendor.priceRange === '₹₹' ? '₹25,000' : '₹50,000+'}</span>
                               </div>
                               <button 
                                  onClick={(e) => handleContact(e, selectedVendor.id, selectedVendor.name)}
                                  disabled={contactedVendors.has(selectedVendor.id)}
                                  className={`w-full py-3.5 rounded-xl font-bold shadow-lg transition-all mb-4 flex items-center justify-center gap-2 ${
                                    contactedVendors.has(selectedVendor.id)
                                      ? 'bg-green-100 text-green-700 cursor-default'
                                      : 'bg-slate-900 text-white hover:bg-primary'
                                  }`}
                               >
                                  {contactedVendors.has(selectedVendor.id) ? <><CheckCircle size={18} /> Inquiry Sent</> : 'Request Quote'}
                               </button>
                               <div className="space-y-3 text-sm text-slate-600">
                                   <div className="flex items-center gap-3">
                                       <Globe size={16} className="text-primary" /> <span>www.website.com</span>
                                   </div>
                                   <div className="flex items-center gap-3">
                                       <Phone size={16} className="text-primary" /> <span>+91 98765 43210</span>
                                   </div>
                                   <div className="flex items-center gap-3">
                                       <Mail size={16} className="text-primary" /> <span>contact@{selectedVendor.name.toLowerCase().replace(/\s/g, '')}.com</span>
                                   </div>
                               </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

const Checkmark = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

export default Marketplace;