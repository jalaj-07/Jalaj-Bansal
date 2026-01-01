import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Event } from '../types';
import { MapPin, Calendar, Clock, Share2, Users, ArrowLeft, Heart, CheckCircle, Loader2, Star, MessageSquare, Edit, Trash2, Download, X, CreditCard, Minus, Plus, Mail, Phone, Globe, Navigation, ChevronRight, Ticket } from 'lucide-react';
import { useToast } from './ToastContext';
import { Backend } from '../services/backend';
import EventCard, { RsvpStatus } from './EventCard';
import EventChat from './EventChat';
import EditEventModal from './EditEventModal';

const EventDetailsSkeleton = () => (
  <div className="pt-24 pb-20 bg-white min-h-screen animate-pulse">
     <div className="h-[400px] w-full bg-slate-200"></div>
     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
           <div className="lg:col-span-2 space-y-12">
              <div className="space-y-4">
                 <div className="h-8 bg-slate-200 rounded w-1/3"></div>
                 <div className="h-4 bg-slate-200 rounded w-full"></div>
                 <div className="h-4 bg-slate-200 rounded w-full"></div>
                 <div className="h-4 bg-slate-200 rounded w-2/3"></div>
              </div>
              <div className="h-40 bg-slate-200 rounded-3xl"></div>
           </div>
           <div className="lg:col-span-1">
              <div className="h-96 bg-slate-200 rounded-3xl"></div>
           </div>
        </div>
     </div>
  </div>
);

const EventDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  // Event Data State
  const [event, setEvent] = useState<Event | null>(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [relatedEvents, setRelatedEvents] = useState<Event[]>([]);

  // User State
  const [allRsvps, setAllRsvps] = useState<Record<string, RsvpStatus>>({});
  const [isOrganizer, setIsOrganizer] = useState(false);

  // Modals
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  
  const [cancelling, setCancelling] = useState(false);
  
  // Booking State
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Load Data
  useEffect(() => {
    const loadData = async () => {
       if (!id) return;
       setLoadingEvent(true);
       try {
         // Simulate slight delay for skeleton demo
         await new Promise(r => setTimeout(r, 600));

         const eventData = await Backend.API.getEvent(id);
         const allEvents = await Backend.API.getEvents();
         const clientData = await Backend.API.getClientDashboard();
         const user = Backend.Auth.getSession();

         if (eventData) {
            setEvent(eventData);
            
            // Filter related events: same category, excluding current
            setRelatedEvents(
                allEvents
                .filter(e => e.category === eventData.category && e.id !== eventData.id)
                .slice(0, 4)
            );
         }

         if (clientData.rsvps) {
             setAllRsvps(clientData.rsvps);
         }

         // Check if user is organizer (Mock logic)
         if (user) {
             // For demo, assume admin/planner rights for logged in user to show controls
             setIsOrganizer(true); 
         }

       } catch (e) {
         console.error("Failed to fetch event data", e);
       } finally {
         setLoadingEvent(false);
       }
    };
    loadData();
    
    const unsubscribe = Backend.API.subscribe('CLIENT', (data) => {
      if (data.rsvps) setAllRsvps(data.rsvps);
    });
    return () => unsubscribe();
  }, [id]);

  if (loadingEvent) {
      return <EventDetailsSkeleton />;
  }

  if (!event) {
    return <div className="pt-32 text-center text-slate-500">Event not found.</div>;
  }

  const dateObj = new Date(event.date);
  const currentRsvp = allRsvps[event.id] || null;

  // --- Handlers ---

  const handleUpdateRsvp = async (eventId: string, status: RsvpStatus) => {
      setAllRsvps(prev => {
        const next = { ...prev };
        if (status === null) delete next[eventId];
        else next[eventId] = status;
        return next;
      });

      try {
         await Backend.API.updateRsvp(eventId, status);
         if (status === 'attending') addToast(`You are going to ${event.title}!`, 'success');
         else if (status === 'interested') addToast(`Marked as interested`, 'info');
         else addToast('RSVP Removed', 'info');
      } catch (e) {
         addToast('Could not update RSVP', 'error');
      }
  };

  const handleBookingConfirm = async () => {
     if (!event) return;
     setProcessingPayment(true);
     // Simulate payment processing
     setTimeout(async () => {
        await handleUpdateRsvp(event.id, 'attending');
        setProcessingPayment(false);
        setShowBookingModal(false);
        addToast('Tickets booked successfully!', 'success');
     }, 2000);
  };

  const addToCalendar = () => {
    if (!event) return;
    const formatDate = (date: Date) => {
       return date.toISOString().replace(/-|:|\.\d\d\d/g,"");
    };
    const startTime = formatDate(new Date(event.date));
    const endTime = formatDate(new Date(new Date(event.date).getTime() + 2*60*60*1000));
    const now = formatDate(new Date());

    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Eventide//NONSGML Eventide//EN',
        'BEGIN:VEVENT',
        `UID:${event.id}@eventide.com`,
        `DTSTAMP:${now}`,
        `URL:${window.location.href}`,
        `DTSTART:${startTime}`,
        `DTEND:${endTime}`,
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
        `LOCATION:${event.location}`,
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Event file downloaded. Open it to add to your calendar.', 'success');
  };

  const handleShareEvent = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: `Check out ${event.title} on Eventide!`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        addToast('Link copied to clipboard!', 'info');
      } catch (err) {
        addToast('Failed to copy link', 'error');
      }
    }
  };

  const handleEditSave = async (updatedEvent: Partial<Event>) => {
      try {
          const updated = await Backend.API.updateEvent(event.id, updatedEvent);
          setEvent(updated);
          addToast('Event details updated successfully', 'success');
      } catch (err) {
          addToast('Failed to update event', 'error');
          throw err;
      }
  };

  const handleCancelEvent = async () => {
      setCancelling(true);
      try {
          await Backend.API.cancelEvent(event.id);
          addToast('Event cancelled successfully. Attendees notified.', 'info');
          navigate('/discovery');
      } catch (err) {
          addToast('Failed to cancel event', 'error');
          setCancelling(false);
      }
  };

  const getPriceValue = () => {
    if (!event || !event.price || event.price === 'Free') return 0;
    const num = parseFloat(event.price.replace(/[^0-9.]/g, ''));
    return isNaN(num) ? 0 : num;
  }

  // Construct Map URL: use coordinates if available, otherwise location string
  const mapSrc = event.coordinates 
    ? `https://maps.google.com/maps?q=${event.coordinates.lat},${event.coordinates.lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`
    : `https://maps.google.com/maps?q=${encodeURIComponent(event.location)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="pt-24 pb-20 bg-white min-h-screen animate-fade-in-up">
      {/* Hero Image Section */}
      <div className="relative h-[400px] lg:h-[500px] w-full overflow-hidden group">
        <img 
          src={event.imageUrl} 
          alt={event.title} 
          className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        
        {/* Navigation */}
        <div className="absolute top-6 left-4 sm:left-8 z-10">
           <Link to="/discovery" className="flex items-center gap-2 text-white/90 hover:text-white bg-black/20 hover:bg-black/40 backdrop-blur-md px-4 py-2 rounded-full transition-all border border-white/10">
              <ArrowLeft size={18} /> Back
           </Link>
        </div>

        {/* Organizer: Action Buttons */}
        {isOrganizer && (
           <div className="absolute top-6 right-6 z-20 flex gap-3">
               <button 
                 onClick={() => setShowEditModal(true)}
                 className="bg-white/90 backdrop-blur-md text-slate-900 px-4 py-2 rounded-full hover:bg-white hover:text-primary transition shadow-lg flex items-center gap-2 font-bold text-sm"
                 title="Edit Event"
               >
                   <Edit size={16} /> Edit
               </button>
               <button 
                 onClick={() => setShowCancelModal(true)}
                 className="bg-red-500/90 backdrop-blur-md text-white px-4 py-2 rounded-full hover:bg-red-600 transition shadow-lg flex items-center gap-2 font-bold text-sm"
                 title="Cancel Event"
               >
                   <Trash2 size={16} /> Cancel
               </button>
           </div>
        )}

        {/* Content Overlay */}
        <div className="absolute bottom-0 left-0 w-full p-6 sm:p-10 lg:p-16 text-white max-w-7xl mx-auto">
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                 <span className="px-3 py-1 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-lg mb-4 inline-block shadow-lg shadow-indigo-900/20">
                    {event.category}
                 </span>
                 <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4 leading-tight drop-shadow-md">
                    {event.title}
                 </h1>
                 <div className="flex flex-wrap gap-6 text-white/90 font-medium">
                    <span className="flex items-center gap-2 backdrop-blur-sm bg-black/10 px-3 py-1 rounded-lg"><Calendar size={20} /> {dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                    <span className="flex items-center gap-2 backdrop-blur-sm bg-black/10 px-3 py-1 rounded-lg"><Clock size={20} /> {dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
                    <span className="flex items-center gap-2 backdrop-blur-sm bg-black/10 px-3 py-1 rounded-lg"><MapPin size={20} /> {event.location}</span>
                 </div>
              </div>
              
              <div className="flex gap-3">
                 <button 
                    onClick={handleShareEvent}
                    className="bg-white/10 backdrop-blur-md p-4 rounded-full hover:bg-white/20 transition text-white border border-white/10"
                    title="Share Event"
                 >
                    <Share2 size={24} />
                 </button>
                 <button 
                    onClick={() => addToast('Added to favorites!', 'success')}
                    className="bg-white/10 backdrop-blur-md p-4 rounded-full hover:bg-white/20 transition text-white border border-white/10"
                    title="Favorite"
                 >
                    <Heart size={24} />
                 </button>
              </div>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-12">
               {/* Description */}
               <section>
                  <h3 className="text-2xl font-bold text-slate-900 mb-6">About this Event</h3>
                  <p className="text-slate-600 text-lg leading-relaxed whitespace-pre-line">
                     {event.description}
                  </p>
               </section>

                {/* Organizer Info */}
               <section>
                   <h3 className="text-2xl font-bold text-slate-900 mb-6">Organizer</h3>
                   <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-6">
                       <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-2xl font-bold text-slate-500 flex-shrink-0">
                           {event.organizer.charAt(0)}
                       </div>
                       <div className="flex-grow text-center md:text-left">
                           <h4 className="text-xl font-bold text-slate-900 mb-1">{event.organizer}</h4>
                           <p className="text-slate-500 text-sm mb-4">Hosted by {event.organizer}</p>
                           
                           {event.organizerContact && (
                               <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                                   {event.organizerContact.email && (
                                       <a href={`mailto:${event.organizerContact.email}`} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary transition">
                                           <Mail size={16} /> {event.organizerContact.email}
                                       </a>
                                   )}
                                   {event.organizerContact.phone && (
                                       <a href={`tel:${event.organizerContact.phone}`} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary transition">
                                           <Phone size={16} /> {event.organizerContact.phone}
                                       </a>
                                   )}
                                   {event.organizerContact.website && (
                                       <a href={`https://${event.organizerContact.website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary transition">
                                           <Globe size={16} /> Website
                                       </a>
                                   )}
                               </div>
                           )}
                       </div>
                   </div>
               </section>


               {/* Event Chat */}
               {currentRsvp === 'attending' && (
                  <section className="animate-fade-in-up">
                    <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                       <MessageSquare className="text-primary" /> Live Discussion
                    </h3>
                    <EventChat eventId={event.id} />
                  </section>
               )}

               {/* Attendees List */}
               <section className="bg-slate-50 rounded-3xl p-8 border border-slate-100">
                  <div className="flex justify-between items-center mb-6">
                     <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Users size={24} className="text-primary" /> Who's going
                     </h3>
                     <span className="text-slate-500 font-medium">{event.attendees} confirmed</span>
                  </div>
                  
                  <div className="flex overflow-x-auto gap-4 pb-4 -mx-2 px-2 scrollbar-hide snap-x">
                     {[1,2,3,4,5,6,7,8].map(i => (
                        <div key={i} className="min-w-[180px] bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition snap-center group">
                           <div className="relative mb-3">
                               <img src={`https://ui-avatars.com/api/?name=User+${i}&background=random`} alt="User" className="w-20 h-20 rounded-full object-cover border-4 border-slate-50 group-hover:border-indigo-50 transition-colors" />
                               <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
                           </div>
                           <p className="font-bold text-slate-900 truncate w-full text-sm mb-1">Attendee {i}</p>
                           <p className="text-xs text-slate-400 mb-4">Member</p>
                           <button 
                              onClick={() => navigate(`/profile/${i}`)}
                              className="px-4 py-2 text-xs font-bold text-primary bg-indigo-50 hover:bg-indigo-100 rounded-xl transition w-full flex items-center justify-center gap-1"
                           >
                              View Profile <ChevronRight size={12} />
                           </button>
                        </div>
                     ))}
                  </div>
               </section>

               {/* Map Location */}
               <section>
                  <div className="flex justify-between items-center mb-6">
                     <h3 className="text-2xl font-bold text-slate-900">Location</h3>
                     <a 
                       href={`https://www.google.com/maps/search/?api=1&query=${event.coordinates ? `${event.coordinates.lat},${event.coordinates.lng}` : encodeURIComponent(event.location)}`} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center gap-2 text-sm font-bold text-primary hover:text-indigo-700 transition"
                     >
                       <Navigation size={16} /> Get Directions
                     </a>
                  </div>
                  <div className="rounded-3xl overflow-hidden shadow-lg border border-slate-100 h-[400px] w-full bg-slate-100 relative group">
                     <iframe 
                       width="100%" 
                       height="100%" 
                       frameBorder="0" 
                       style={{ border: 0 }}
                       src={mapSrc}
                       allowFullScreen
                       className="grayscale group-hover:grayscale-0 transition-all duration-700"
                     ></iframe>
                     <div className="absolute bottom-4 right-4 bg-white px-4 py-2 rounded-xl shadow-md text-xs font-bold text-slate-800 pointer-events-none">
                        {event.location}
                     </div>
                  </div>
               </section>
            </div>

            {/* Sidebar Booking Card */}
            <div className="lg:col-span-1 space-y-8">
               <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 sticky top-24">
                  <div className="flex justify-between items-center mb-6">
                     <span className="text-slate-500 font-medium">Price per person</span>
                     <span className="text-3xl font-extrabold text-slate-900">{event.price || 'Free'}</span>
                  </div>

                  <div className="space-y-4 mb-8">
                     <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                           <Calendar className="text-slate-400" size={20} />
                           <div>
                              <p className="text-xs font-bold text-slate-500 uppercase">Date</p>
                              <p className="font-bold text-slate-900">{dateObj.toLocaleDateString()}</p>
                           </div>
                        </div>
                     </div>
                     <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                           <Clock className="text-slate-400" size={20} />
                           <div>
                              <p className="text-xs font-bold text-slate-500 uppercase">Time</p>
                              <p className="font-bold text-slate-900">{dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* RSVP Buttons Section */}
                  <div className="space-y-4">
                     {currentRsvp === 'attending' && (
                         <div className="w-full py-4 bg-green-50 text-green-700 rounded-2xl font-bold text-lg border border-green-200 flex items-center justify-center gap-2 animate-fade-in-up">
                            <CheckCircle size={24} />
                            <span>You're Going!</span>
                         </div>
                     )}

                     <div className="flex gap-3">
                        <button
                            onClick={() => currentRsvp === 'attending' ? handleUpdateRsvp(event.id, null) : setShowBookingModal(true)}
                            className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 ${
                                currentRsvp === 'attending' 
                                ? 'bg-white border-2 border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-100' 
                                : 'bg-slate-900 text-white hover:bg-primary'
                            }`}
                        >
                            {currentRsvp === 'attending' ? <X size={18} /> : <Ticket size={18} />}
                            {currentRsvp === 'attending' ? 'Cancel' : 'Attending'}
                        </button>
                        
                        <button
                            onClick={() => handleUpdateRsvp(event.id, currentRsvp === 'interested' ? null : 'interested')}
                            className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all border shadow-sm active:scale-95 ${
                                currentRsvp === 'interested'
                                ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            <Star size={18} className={currentRsvp === 'interested' ? 'fill-current' : ''} />
                            Interested
                        </button>
                     </div>

                     <button 
                        onClick={addToCalendar}
                        className="w-full py-3 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition flex items-center justify-center gap-2"
                     >
                        <Download size={16} /> Add to Calendar
                     </button>
                  </div>
                  
                  <p className="text-center text-xs text-slate-400 mt-4">
                     No hidden fees. Cancel anytime.
                  </p>

                  {/* QR Code Section */}
                  <div className="mt-8 pt-8 border-t border-slate-100 text-center">
                        <h3 className="font-bold text-slate-900 mb-4 flex items-center justify-center gap-2 text-sm uppercase tracking-wide">
                            Event Check-in
                        </h3>
                        <div className="bg-white p-3 inline-block rounded-2xl border border-slate-200 shadow-sm group cursor-pointer hover:shadow-md transition">
                            <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(window.location.href)}`} 
                                alt="Event QR" 
                                className="w-32 h-32 opacity-90 group-hover:opacity-100 transition-opacity"
                            />
                        </div>
                        <p className="text-xs text-slate-400 mt-3 font-medium">Scan to view details on mobile</p>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Recommended Events */}
      {relatedEvents.length > 0 && (
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 border-t border-slate-100 pt-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-8">You Might Also Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
               {relatedEvents.map(related => (
                  <EventCard 
                     key={related.id} 
                     event={related} 
                     rsvpStatus={allRsvps[related.id] || null}
                     onRsvp={(status) => handleUpdateRsvp(related.id, status)}
                  />
               ))}
            </div>
         </div>
      )}

      {/* Edit Modal */}
      {event && (
        <EditEventModal
            event={event}
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            onSave={handleEditSave}
        />
      )}

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowBookingModal(false)}></div>
          <div className="bg-white rounded-3xl w-full max-w-lg relative z-10 shadow-2xl animate-fade-in-up overflow-hidden">
             <div className="bg-slate-900 p-6 text-white relative">
                 <button onClick={() => setShowBookingModal(false)} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition"><X size={20} /></button>
                 <h2 className="text-2xl font-bold mb-1">Complete Booking</h2>
                 <p className="text-white/70 text-sm">{event.title}</p>
             </div>
             
             <div className="p-6">
                {/* Ticket Selection */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
                   <div className="flex justify-between items-center mb-3">
                      <span className="font-bold text-slate-900">General Admission</span>
                      <span className="font-bold text-primary">{event.price}</span>
                   </div>
                   <div className="flex items-center justify-between">
                       <span className="text-sm text-slate-500">Select Quantity</span>
                       <div className="flex items-center gap-3 bg-white rounded-lg border border-slate-200 p-1">
                          <button onClick={() => setTicketQuantity(Math.max(1, ticketQuantity - 1))} className="p-2 hover:bg-slate-50 rounded-md text-slate-500"><Minus size={16}/></button>
                          <span className="font-bold text-slate-900 w-6 text-center">{ticketQuantity}</span>
                          <button onClick={() => setTicketQuantity(Math.min(10, ticketQuantity + 1))} className="p-2 hover:bg-slate-50 rounded-md text-slate-900"><Plus size={16}/></button>
                       </div>
                   </div>
                </div>

                {/* Summary */}
                <div className="space-y-3 mb-8">
                   <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Subtotal</span>
                      <span className="font-medium">₹{(getPriceValue() * ticketQuantity).toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Service Fee</span>
                      <span className="font-medium">₹{(getPriceValue() * ticketQuantity * 0.05).toFixed(0)}</span>
                   </div>
                   <div className="flex justify-between text-lg font-bold pt-3 border-t border-slate-100">
                      <span>Total</span>
                      <span>₹{(getPriceValue() * ticketQuantity * 1.05).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                   </div>
                </div>

                {/* Payment Mock */}
                <button 
                   onClick={handleBookingConfirm}
                   disabled={processingPayment}
                   className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-primary transition shadow-lg flex items-center justify-center gap-3 disabled:opacity-70"
                >
                   {processingPayment ? (
                      <>
                        <Loader2 className="animate-spin" /> Processing...
                      </>
                   ) : (
                      <>
                        <CreditCard size={20} /> Pay & Confirm
                      </>
                   )}
                </button>
                <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                   <CheckCircle size={12} /> Secure transaction
                </p>
             </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity" onClick={() => setShowCancelModal(false)}></div>
           <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-fade-in-up border border-slate-100 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-red-500/20 shadow-lg">
                  <Trash2 size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Cancel Event?</h3>
              <p className="text-slate-500 mb-8 leading-relaxed">
                  Are you sure you want to cancel <span className="font-bold text-slate-900">{event.title}</span>?<br/>
                  <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-1 rounded-lg mt-2 inline-block">This action cannot be undone.</span>
              </p>
              
              <div className="flex flex-col gap-3">
                 <button 
                    onClick={handleCancelEvent} 
                    disabled={cancelling} 
                    className="w-full py-3.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition shadow-lg shadow-red-600/30 flex justify-center items-center gap-2"
                 >
                    {cancelling ? <Loader2 className="animate-spin" size={18} /> : 'Confirm Cancellation'}
                 </button>
                 <button 
                    onClick={() => setShowCancelModal(false)} 
                    className="w-full py-3.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition"
                 >
                    Keep Event
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default EventDetails;