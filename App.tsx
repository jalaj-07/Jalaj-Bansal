import React, { useState, useRef, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard'; // Client Dashboard
import VendorDashboard from './components/VendorDashboard';
import PlannerDashboard from './components/PlannerDashboard';
import EventDiscovery from './components/EventDiscovery';
import EventDetails from './components/EventDetails';
import Marketplace from './components/Marketplace';
import Login from './components/Login';
import ProfileSettings from './components/ProfileSettings';
import UserProfile from './components/UserProfile';
import MyEvents from './components/MyEvents';
import { generateEventAdvice } from './services/geminiService';
import { Backend } from './services/backend';
import { MessageSquare, Send, X, Bot, Sparkles, ArrowRight, Map, Users as UsersIcon, CheckCircle, Mail, Phone, Globe, Star, ShieldCheck, Zap, Heart, TrendingUp, Calendar as CalendarIcon, IndianRupee } from 'lucide-react';
import { ChatMessage, UserRole, User } from './types';
import { ToastProvider } from './components/ToastContext';

// --- Utility Components ---

const RevealOnScroll: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
  
    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          // Update state based on intersection to allow reverse transition
          setIsVisible(entry.isIntersecting);
        },
        { threshold: 0.15 } // Slightly increased threshold for smoother toggle
      );
      if (ref.current) observer.observe(ref.current);
      return () => observer.disconnect();
    }, []);
  
    return (
      <div ref={ref} className={`${className} transition-all duration-1000 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {children}
      </div>
    );
};

// --- Static Content Pages ---

const StaticPage = ({ title, subtitle, content }: { title: string, subtitle?: string, content: React.ReactNode }) => (
  <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto min-h-screen animate-fade-in-up">
    <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">{title}</h1>
        {subtitle && <p className="text-xl text-slate-500">{subtitle}</p>}
    </div>
    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
        <div className="prose prose-lg text-slate-600 max-w-none">
            {content}
        </div>
    </div>
  </div>
);

const PricingPage = () => (
    <StaticPage 
        title="Simple, Transparent Pricing" 
        subtitle="Choose the plan that fits your needs."
        content={
            <div className="grid md:grid-cols-3 gap-8 mt-8 not-prose">
                <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col">
                    <h3 className="font-bold text-xl mb-2">Client</h3>
                    <div className="text-3xl font-bold mb-4">₹0</div>
                    <ul className="space-y-2 text-sm text-slate-600 mb-6 flex-grow">
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Discover Local Events</li>
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Create Private Plans</li>
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Basic Support</li>
                    </ul>
                    <button className="w-full py-2 bg-white border border-slate-300 rounded-xl font-bold hover:bg-slate-50">Current Plan</button>
                </div>
                 <div className="p-6 rounded-2xl border-2 border-primary bg-white relative shadow-xl flex flex-col transform md:-translate-y-4">
                    <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg">POPULAR</div>
                    <h3 className="font-bold text-xl mb-2 text-primary">Vendor Pro</h3>
                    <div className="text-3xl font-bold mb-4">₹2,999<span className="text-sm font-normal text-slate-400">/mo</span></div>
                    <ul className="space-y-2 text-sm text-slate-600 mb-6 flex-grow">
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Unlimited Event Listings</li>
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Advanced Analytics</li>
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Priority Support</li>
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Verified Badge</li>
                    </ul>
                    <button className="w-full py-2 bg-primary text-white rounded-xl font-bold hover:bg-indigo-700">Start 14-Day Trial</button>
                </div>
                 <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col">
                    <h3 className="font-bold text-xl mb-2">Planner Suite</h3>
                    <div className="text-3xl font-bold mb-4">₹4,999<span className="text-sm font-normal text-slate-400">/mo</span></div>
                    <ul className="space-y-2 text-sm text-slate-600 mb-6 flex-grow">
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Multi-project Management</li>
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Client Portals</li>
                        <li className="flex gap-2"><CheckCircle size={16} className="text-green-500 flex-shrink-0"/> Team Collaboration</li>
                    </ul>
                    <button className="w-full py-2 bg-white border border-slate-300 rounded-xl font-bold hover:bg-slate-50">Contact Sales</button>
                </div>
            </div>
        }
    />
);

const AboutPage = () => (
    <StaticPage 
        title="About Eventide" 
        subtitle="Bridging the gap between digital planning and real-world experiences."
        content={
            <div className="space-y-6 text-lg">
                <p>Eventide was founded with a singular mission: to bring people together. In an era where digital connectivity is at an all-time high, genuine social interaction often suffers from administrative friction. We are changing that.</p>
                <div className="grid md:grid-cols-2 gap-6 my-8 not-prose">
                     <div className="bg-slate-50 p-6 rounded-2xl">
                        <h4 className="font-bold text-slate-900 mb-2">Our Vision</h4>
                        <p className="text-sm">To be the world's leading social discovery engine, making every event accessible and every plan effortless.</p>
                     </div>
                     <div className="bg-slate-50 p-6 rounded-2xl">
                        <h4 className="font-bold text-slate-900 mb-2">Our Values</h4>
                        <p className="text-sm">Community first, transparency in business, and innovation in design.</p>
                     </div>
                </div>
                <p>Whether you are a solo explorer in a new city, a couple planning your dream wedding, or a vendor looking to grow your business, Eventide is built for you.</p>
            </div>
        }
    />
);

const CareersPage = () => (
    <StaticPage
        title="Join Our Team"
        subtitle="Build the future of social connectivity."
        content={
             <div className="text-center py-12 not-prose">
                 <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                    <Sparkles size={40} />
                 </div>
                 <h3 className="text-2xl font-bold text-slate-900 mb-4">We are hiring!</h3>
                 <p className="mb-8 text-slate-500">We are looking for passionate engineers, designers, and product managers.</p>
                 <div className="flex flex-col gap-4 max-w-md mx-auto">
                    {['Senior Frontend Engineer', 'Backend Developer (Node.js)', 'Product Designer'].map(role => (
                        <div key={role} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-primary cursor-pointer transition bg-slate-50 group">
                            <span className="font-bold text-slate-700 group-hover:text-primary transition-colors">{role}</span>
                            <ArrowRight size={16} className="text-slate-400 group-hover:text-primary" />
                        </div>
                    ))}
                 </div>
             </div>
        }
    />
);

const ContactPage = () => (
    <StaticPage
        title="Contact Us"
        subtitle="We'd love to hear from you."
        content={
            <div className="grid md:grid-cols-2 gap-12 not-prose">
                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Get in touch</h3>
                    <p className="mb-6 text-slate-600">Have a question about the platform? Need support with your vendor account? Our team is here to help.</p>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-slate-600">
                             <Mail className="w-5 h-5 text-primary" /> <span>support@eventide.com</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-600">
                             <Phone className="w-5 h-5 text-primary" /> <span>+91 123 456 7890</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-600">
                             <Globe className="w-5 h-5 text-primary" /> <span>Bangalore, India</span>
                        </div>
                    </div>
                </div>
                <form className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Name</label>
                        <input type="text" className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:border-primary" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
                        <input type="email" className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:border-primary" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Message</label>
                        <textarea className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:border-primary h-32"></textarea>
                    </div>
                    <button type="button" className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-primary transition">Send Message</button>
                </form>
            </div>
        }
    />
);

const LegalPage = ({ type }: { type: 'privacy' | 'terms' }) => (
    <StaticPage
        title={type === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
        subtitle={`Last updated: ${new Date().toLocaleDateString()}`}
        content={
            <div className="space-y-4 text-sm">
                <p><strong>1. Introduction</strong><br/>Welcome to Eventide. By accessing our platform, you agree to these terms...</p>
                <p><strong>2. Data Collection</strong><br/>We collect data to provide better services to all our users...</p>
                <p><strong>3. User Responsibilities</strong><br/>Users are responsible for maintaining the confidentiality of their account...</p>
                <p className="text-slate-400 italic">This is a placeholder for the full legal document.</p>
            </div>
        }
    />
);

// --- Modern Landing Page ---

const LandingPage = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (heroRef.current) {
      const { left, top, width, height } = heroRef.current.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / height - 0.5;
      setMousePosition({ x, y });
    }
  };

  return (
  <div className="overflow-hidden bg-slate-50">
    {/* 1. Hero Section with Parallax Effect */}
    <div 
        ref={heroRef}
        onMouseMove={handleMouseMove}
        className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 bg-white overflow-hidden min-h-[90vh] flex items-center"
    >
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
         <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-indigo-200/30 rounded-full blur-[100px] animate-blob mix-blend-multiply"></div>
         <div className="absolute top-[20%] -right-[10%] w-[40%] h-[60%] bg-pink-200/30 rounded-full blur-[100px] animate-blob animation-delay-2000 mix-blend-multiply"></div>
         <div className="absolute -bottom-[10%] left-[20%] w-[30%] h-[40%] bg-violet-200/30 rounded-full blur-[100px] animate-blob animation-delay-4000 mix-blend-multiply"></div>
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-[0.03]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Hero Text */}
            <div className="text-center lg:text-left space-y-8 animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-600 mb-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    Now available in Bangalore
                </div>
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                  The Platform for <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500">
                    Shared Moments
                  </span>
                </h1>
                <p className="text-xl text-slate-500 leading-relaxed max-w-lg mx-auto lg:mx-0">
                  Clients, Vendors, and Planners united in one ecosystem. From discovery to booking, we make every event seamless.
                </p>
                
                <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                  <Link to="/login" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-primary hover:shadow-xl hover:shadow-indigo-500/20 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2">
                    Start Planning <ArrowRight size={20} />
                  </Link>
                  <Link to="/marketplace" className="px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 hover:border-slate-300 transition-all transform hover:-translate-y-1">
                    Explore Vendors
                  </Link>
                </div>

                <div className="pt-8 flex items-center justify-center lg:justify-start gap-6 text-sm font-medium text-slate-400">
                    <span className="flex items-center gap-2"><CheckCircle size={16} className="text-green-500" /> Free for Clients</span>
                    <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-blue-500" /> Verified Pros</span>
                </div>
            </div>

            {/* Hero Visual - Parallax Dashboard */}
            <div className="relative hidden lg:block perspective-1000">
                <div 
                    className="relative w-full aspect-[4/3] transition-transform duration-100 ease-out"
                    style={{
                        transform: `rotateY(${mousePosition.x * 10}deg) rotateX(${-mousePosition.y * 10}deg)`
                    }}
                >
                    {/* Main Card */}
                    <div className="absolute inset-0 bg-white rounded-[2rem] shadow-2xl border-4 border-slate-900/5 overflow-hidden z-10">
                        <img 
                            src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=1600" 
                            alt="Dashboard" 
                            className="w-full h-full object-cover opacity-90"
                        />
                        {/* Overlay UI Mockup */}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60 flex items-end p-8">
                            <div className="text-white">
                                <p className="text-sm font-bold uppercase tracking-wider opacity-80 mb-2">Upcoming Event</p>
                                <h3 className="text-3xl font-bold">Summer Music Festival</h3>
                                <div className="flex items-center gap-4 mt-4">
                                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-sm font-bold">Aug 24</span>
                                    <div className="flex -space-x-2">
                                        {[1,2,3,4].map(i => (
                                            <div key={i} className="w-8 h-8 rounded-full bg-white/30 border-2 border-transparent" />
                                        ))}
                                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white text-slate-900 text-xs font-bold">+42</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Floating Element 1 - Top Right */}
                    <div 
                        className="absolute -top-12 -right-8 bg-white p-4 rounded-2xl shadow-xl z-20 animate-pulse-slow max-w-[200px]"
                        style={{ transform: `translateZ(50px) translateX(${-mousePosition.x * 20}px)` }}
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                <IndianRupee size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 font-bold">Budget Saved</p>
                                <p className="text-lg font-bold text-slate-900">₹45,000</p>
                            </div>
                        </div>
                    </div>

                    {/* Floating Element 2 - Bottom Left */}
                    <div 
                        className="absolute -bottom-8 -left-8 bg-white p-4 rounded-2xl shadow-xl z-20 max-w-[240px]"
                        style={{ transform: `translateZ(80px) translateX(${mousePosition.x * 30}px)` }}
                    >
                        <div className="flex items-center gap-3">
                            <img src="https://ui-avatars.com/api/?name=Sarah+P&background=random" className="w-10 h-10 rounded-full" alt="" />
                            <div>
                                <p className="text-xs font-bold text-primary">New Message</p>
                                <p className="text-sm text-slate-700 font-medium line-clamp-1">"The venue is confirmed!"</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>

    {/* 2. Infinite Marquee / Trust Indicators */}
    <div className="py-12 bg-white border-y border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-12 opacity-100 transition-all duration-500 overflow-hidden whitespace-nowrap">
            {['TechCrunch', 'Forbes', 'EventWeekly', 'The Verge', 'Wired', 'WedMeGood'].map((brand, i) => (
                <span 
                    key={i} 
                    className="text-2xl font-extrabold text-slate-300 mx-10 select-none transition-all duration-300 hover:text-slate-900 hover:scale-110 cursor-default"
                >
                    {brand}
                </span>
            ))}
             {['TechCrunch', 'Forbes', 'EventWeekly', 'The Verge', 'Wired', 'WedMeGood'].map((brand, i) => (
                <span 
                    key={`dup-${i}`} 
                    className="text-2xl font-extrabold text-slate-300 mx-10 select-none md:hidden transition-all duration-300 hover:text-slate-900 hover:scale-110 cursor-default"
                >
                    {brand}
                </span>
            ))}
        </div>
    </div>

    {/* 3. Bento Grid Features */}
    <div className="py-24 bg-slate-50">
       <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 max-w-2xl mx-auto">
             <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Everything you need, in one place.</h2>
             <p className="text-slate-500 text-lg">We've dismantled the silos between clients, vendors, and planners.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[300px]">
             {/* Card 1: Large Span */}
             <RevealOnScroll className="md:col-span-2 row-span-1 bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-xl transition-all">
                <div className="relative z-10 max-w-sm">
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-primary mb-6">
                        <Sparkles size={24} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">AI-Powered Planning</h3>
                    <p className="text-slate-500">Stuck for ideas? Our Gemini-powered assistant generates themes, schedules, and vendor recommendations instantly.</p>
                </div>
                <div className="absolute right-0 bottom-0 w-1/2 h-full bg-gradient-to-l from-indigo-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all"></div>
             </RevealOnScroll>

             {/* Card 2: Vertical */}
             <RevealOnScroll className="md:col-span-1 row-span-2 bg-gradient-to-b from-slate-900 to-slate-800 rounded-[2rem] p-8 shadow-xl text-white relative overflow-hidden group">
                <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6">
                        <ShieldCheck size={24} />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Verified Vendors</h3>
                    <p className="text-slate-400 mb-8">Access a curated marketplace of top-tier professionals. Reviews, portfolios, and pricing upfront.</p>
                    
                    <div className="space-y-3">
                        {[1,2,3].map(i => (
                            <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500"></div>
                                <div className="h-2 w-20 bg-white/20 rounded-full"></div>
                            </div>
                        ))}
                    </div>
                </div>
             </RevealOnScroll>

             {/* Card 3 */}
             <RevealOnScroll className="md:col-span-1 bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 group hover:border-primary/30 transition-all">
                <div className="w-12 h-12 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600 mb-6">
                    <Heart size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Social Discovery</h3>
                <p className="text-slate-500 text-sm">Find events near you and see where your friends are going.</p>
             </RevealOnScroll>

             {/* Card 4 */}
             <RevealOnScroll className="md:col-span-1 bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 group hover:border-blue-300 transition-all">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                    <Zap size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Real-time Collaboration</h3>
                <p className="text-slate-500 text-sm">Chat, share files, and update timelines instantly.</p>
             </RevealOnScroll>
          </div>
       </div>
    </div>

    {/* 4. Interactive "How it Works" */}
    <div className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
            <div className="mb-16">
                <span className="text-primary font-bold tracking-wider uppercase text-sm">The Journey</span>
                <h2 className="text-4xl font-extrabold text-slate-900 mt-2">From Idea to Reality</h2>
            </div>

            <div className="grid md:grid-cols-4 gap-8">
                {[
                    { icon: Map, title: "Discover", desc: "Browse events or start a private project.", color: "bg-blue-100 text-blue-600" },
                    { icon: UsersIcon, title: "Connect", desc: "Find vendors or invite guests easily.", color: "bg-purple-100 text-purple-600" },
                    { icon: CalendarIcon, title: "Plan", desc: "Use our tools to manage budget & time.", color: "bg-pink-100 text-pink-600" },
                    { icon: Star, title: "Experience", desc: "Enjoy the moment, we handle the rest.", color: "bg-yellow-100 text-yellow-600" }
                ].map((step, idx) => (
                    <RevealOnScroll key={idx} className="group cursor-default">
                        <div className="relative pl-8 md:pl-0 md:pt-8 border-l-2 md:border-l-0 md:border-t-2 border-slate-100 group-hover:border-primary transition-colors duration-500 h-full">
                            <span className="absolute -left-[9px] md:-top-[9px] md:left-0 w-4 h-4 rounded-full bg-white border-4 border-slate-200 group-hover:border-primary transition-colors"></span>
                            
                            <div className={`w-14 h-14 ${step.color} rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform`}>
                                <step.icon size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                            <p className="text-slate-500 leading-relaxed">{step.desc}</p>
                        </div>
                    </RevealOnScroll>
                ))}
            </div>
        </div>
    </div>

    {/* 5. CTA Section */}
    <div className="py-24 px-4">
        <div className="max-w-6xl mx-auto bg-slate-900 rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden shadow-2xl">
            {/* Abstract Shapes */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary rounded-full blur-[100px] opacity-30"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-500 rounded-full blur-[100px] opacity-30"></div>
            
            <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-8 leading-tight">
                    Ready to create <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-pink-400">unforgettable memories?</span>
                </h2>
                <p className="text-xl text-slate-400 mb-12">
                    Join thousands of planners, vendors, and party-goers on Eventide today.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <Link to="/login" className="px-10 py-4 bg-white text-slate-900 rounded-full font-bold text-lg hover:bg-slate-100 hover:scale-105 transition-all shadow-lg shadow-white/10">
                        Get Started Free
                    </Link>
                    <Link to="/contact" className="px-10 py-4 bg-transparent border border-slate-700 text-white rounded-full font-bold text-lg hover:bg-slate-800 transition-all">
                        Contact Sales
                    </Link>
                </div>
            </div>
        </div>
    </div>
  </div>
  );
};

const FeatureCard = ({ icon, color, title, desc }: any) => (
  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
     <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-${color.split(' ')[0]}/30`}>
        {icon}
     </div>
     <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
     <p className="text-slate-500 leading-relaxed">{desc}</p>
  </div>
);

// AI Assistant Component
const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '0', sender: 'ai', text: 'Hi! I\'m Eventide AI. Need help planning your next big event?', timestamp: new Date() }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    // Call Gemini Service
    const aiResponseText = await generateEventAdvice(userMsg.text);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'ai',
      text: aiResponseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  }, [inputValue]);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 right-8 p-4 rounded-full bg-slate-900 text-white shadow-2xl hover:scale-110 transition-transform z-40 group ${isOpen ? 'hidden' : 'block'}`}
      >
        <div className="absolute inset-0 bg-primary rounded-full opacity-0 group-hover:opacity-20 animate-ping"></div>
        <Bot size={28} />
      </button>

      {isOpen && (
        <div className="fixed bottom-8 right-8 w-72 h-[400px] bg-white rounded-3xl shadow-2xl z-50 flex flex-col border border-slate-100 overflow-hidden animate-fade-in-up ring-1 ring-slate-900/5">
          {/* Chat Header */}
          <div className="bg-slate-900 p-3 flex justify-between items-center text-white shadow-md">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                 <Sparkles size={16} className="text-yellow-400" />
              </div>
              <div>
                <span className="font-bold block text-sm">Eventide AI</span>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                   <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Online
                </span>
              </div>
            </div>
            <button 
                onClick={() => setIsOpen(false)} 
                className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition text-white flex items-center justify-center"
                aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4 bg-slate-50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'ai' && (
                   <div className="w-6 h-6 rounded-full bg-slate-900 flex-shrink-0 flex items-center justify-center text-white text-[10px] mr-2 mt-1">AI</div>
                )}
                <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-xs shadow-sm ${
                  msg.sender === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                 <div className="w-6 h-6 rounded-full bg-slate-900 flex-shrink-0 flex items-center justify-center text-white text-[10px] mr-2 mt-1">AI</div>
                 <div className="bg-white px-3 py-2 rounded-2xl rounded-tl-none border border-slate-100 flex gap-1 items-center shadow-sm">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-slate-100">
            <div className="relative">
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask for ideas..."
                className="w-full bg-slate-100 border-0 rounded-full pl-4 pr-10 py-2.5 text-xs focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none text-slate-700"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-primary text-white p-1.5 rounded-full hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm"
              >
                <Send size={14} />
              </button>
            </div>
            <div className="text-center mt-1.5">
               <span className="text-[9px] text-slate-400">Powered by Gemini AI</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Main App Controller
const AppController = () => {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  // Initialize Backend & Restore Session
  useEffect(() => {
    Backend.init();
    const sessionUser = Backend.Auth.getSession();
    if (sessionUser) {
      setUser(sessionUser);
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    // Redirect based on role
    switch (loggedInUser.role) {
      case UserRole.CLIENT:
        navigate('/client/dashboard');
        break;
      case UserRole.VENDOR:
        navigate('/vendor/dashboard');
        break;
      case UserRole.PLANNER:
        navigate('/planner/dashboard');
        break;
    }
  };

  const handleLogout = async () => {
    await Backend.Auth.logout();
    setUser(null);
    navigate('/');
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser); // Triggers re-render and updates navbar
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-primary selection:text-white">
      <Navbar user={user} onLogout={handleLogout} />
      
      <div className="flex-grow">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/marketplace" element={user ? <Marketplace /> : <Navigate to="/login" />} />
          <Route path="/discovery" element={user ? <EventDiscovery /> : <Navigate to="/login" />} />
          <Route path="/event/:id" element={<EventDetails />} />
          
          {/* Static Pages */}
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          
          {/* Protected Client Routes */}
          <Route path="/client/dashboard" element={
            user?.role === UserRole.CLIENT ? <Dashboard /> : <Navigate to="/login" />
          } />

          <Route path="/my-events" element={
            user?.role === UserRole.CLIENT ? <MyEvents /> : <Navigate to="/login" />
          } />
          
          {/* Protected Vendor Routes */}
          <Route path="/vendor/dashboard" element={
            user?.role === UserRole.VENDOR ? <VendorDashboard /> : <Navigate to="/login" />
          } />

           {/* Protected Planner Routes */}
           <Route path="/planner/dashboard" element={
            user?.role === UserRole.PLANNER ? <PlannerDashboard /> : <Navigate to="/login" />
          } />

           {/* Profile Settings */}
           <Route path="/profile" element={
             user ? <ProfileSettings onUpdateUser={handleUserUpdate} /> : <Navigate to="/login" />
           } />

           {/* Public User Profile */}
           <Route path="/profile/:id" element={<UserProfile />} />
        </Routes>
      </div>

      <AIAssistant />

      <footer className="bg-white border-t border-slate-200 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-1">
             <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                    <circle cx="18.5" cy="5.5" r="1.5" className="opacity-70" />
                    <circle cx="5.5" cy="18.5" r="1" className="opacity-70" />
                  </svg>
                </div>
                <span className="font-bold text-xl text-slate-900">Eventide</span>
             </div>
             <p className="text-slate-500 text-sm">Connecting people through shared experiences.</p>
          </div>
          <div>
             <h4 className="font-bold text-slate-900 mb-4">Platform</h4>
             <ul className="space-y-2 text-sm text-slate-500">
                <li><Link to="/discovery" className="hover:text-primary">Discovery</Link></li>
                <li><Link to="/marketplace" className="hover:text-primary">Marketplace</Link></li>
                <li><Link to="/pricing" className="hover:text-primary">Pricing</Link></li>
             </ul>
          </div>
          <div>
             <h4 className="font-bold text-slate-900 mb-4">Company</h4>
             <ul className="space-y-2 text-sm text-slate-500">
                <li><Link to="/about" className="hover:text-primary">About</Link></li>
                <li><Link to="/careers" className="hover:text-primary">Careers</Link></li>
                <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
             </ul>
          </div>
          <div>
             <h4 className="font-bold text-slate-900 mb-4">Legal</h4>
             <ul className="space-y-2 text-sm text-slate-500">
                <li><Link to="/privacy" className="hover:text-primary">Privacy</Link></li>
                <li><Link to="/terms" className="hover:text-primary">Terms</Link></li>
             </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 text-center text-slate-400 text-sm border-t border-slate-100 pt-8">
          <p>© 2023 Eventide Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <ToastProvider>
        <AppController />
      </ToastProvider>
    </Router>
  );
};

export default App;