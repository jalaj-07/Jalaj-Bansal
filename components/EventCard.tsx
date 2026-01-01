import React, { useState } from 'react';
import { Event } from '../types';
import { MapPin, Heart, Calendar, CheckCircle, Star, CalendarPlus, ArrowUpRight, Tag, Loader2, Edit2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from './ToastContext';

export type RsvpStatus = 'attending' | 'interested' | null;

interface EventCardProps {
  event: Event;
  style?: React.CSSProperties;
  rsvpStatus?: RsvpStatus;
  onRsvp?: (status: RsvpStatus) => Promise<void> | void;
  onEdit?: (event: Event) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, style, rsvpStatus, onRsvp, onEdit }) => {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState<'attending' | 'interested' | null>(null);
  
  const dateObj = new Date(event.date);
  const month = dateObj.toLocaleString('default', { month: 'short' });
  const day = dateObj.getDate();
  const time = dateObj.toLocaleTimeString('default', { hour: '2-digit', minute: '2-digit' });

  const handleRsvpClick = async (e: React.MouseEvent, status: RsvpStatus) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (onRsvp) {
      const targetState = status === 'attending' ? 'attending' : 'interested';
      setProcessing(targetState);
      
      try {
        await onRsvp(rsvpStatus === status ? null : status);
      } finally {
        setProcessing(null);
      }
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onEdit) onEdit(event);
  };

  const handleActionClick = async (e: React.MouseEvent, action: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (action === 'calendar') {
        const formatDate = (date: Date) => date.toISOString().replace(/-|:|\.\d\d\d/g,"");
        const start = new Date(event.date);
        const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); 
        const now = formatDate(new Date());

        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Eventide//NONSGML Eventide//EN',
            'BEGIN:VEVENT',
            `UID:${event.id}@eventide.com`,
            `DTSTAMP:${now}`,
            `URL:${window.location.origin}/#/event/${event.id}`,
            `DTSTART:${formatDate(start)}`,
            `DTEND:${formatDate(end)}`,
            `SUMMARY:${event.title}`,
            `DESCRIPTION:${event.description.substring(0, 150).replace(/\n/g, '\\n')}...`,
            `LOCATION:${event.location}`,
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}.ics`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        addToast('Event added to your calendar file', 'success');

    } else if (action === 'share') {
        const shareUrl = `${window.location.origin}/#/event/${event.id}`;
        const shareData = {
            title: event.title,
            text: `Check out ${event.title} on Eventide!`,
            url: shareUrl,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                // User cancelled
            }
        } else {
            await navigator.clipboard.writeText(shareUrl);
            addToast('Event link copied to clipboard!', 'info');
        }

    } else if (action === 'wishlist') {
      addToast('Added to favorites!', 'success');
    }
  };

  const navigateToEvent = () => {
    navigate(`/event/${event.id}`);
  };

  return (
    <div 
      onClick={navigateToEvent}
      className={`group bg-white rounded-[2rem] overflow-hidden border shadow-sm transition-all duration-500 ease-out transform hover:scale-[1.02] hover:-translate-y-1 hover:shadow-2xl hover:z-10 relative flex flex-col h-full cursor-pointer ${
        rsvpStatus === 'attending' ? 'border-green-400 ring-4 ring-green-50' : 
        rsvpStatus === 'interested' ? 'border-yellow-400 ring-4 ring-yellow-50' : 'border-slate-100 hover:border-slate-200'
      }`}
      style={style}
    >
        {/* Image Area */}
        <div className="relative h-64 overflow-hidden">
          <img 
            src={event.imageUrl} 
            alt={event.title} 
            className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-80"></div>
          
          <button 
            aria-label="Add to favorites"
            className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-all z-10 hover:scale-110"
            onClick={(e) => handleActionClick(e, 'wishlist')}
          >
            <Heart size={20} />
          </button>
          
          {/* Top RSVP Badge - Only shows over image for context */}
          {rsvpStatus && (
            <div className="absolute top-4 left-4 z-10 animate-fade-in-up">
               {rsvpStatus === 'attending' ? (
                 <span className="bg-green-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg flex items-center gap-1.5 border border-green-400/50 backdrop-blur-sm">
                    <CheckCircle size={14} fill="currentColor" className="text-white" /> Going
                 </span>
               ) : (
                 <span className="bg-yellow-400 text-slate-900 px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg flex items-center gap-1.5 border border-yellow-300/50 backdrop-blur-sm">
                    <Star size={14} fill="currentColor" className="text-slate-900" /> Interested
                 </span>
               )}
            </div>
          )}
          
          <div className="absolute bottom-4 left-4 text-white">
            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-[10px] font-bold mb-2 uppercase tracking-wide shadow-sm">
              {event.category}
            </span>
          </div>

          {onEdit && (
            <button
                onClick={handleEditClick}
                className="absolute bottom-4 right-4 bg-white text-slate-900 p-2.5 rounded-full shadow-lg hover:bg-primary hover:text-white transition-colors z-20"
                title="Edit Event"
            >
                <Edit2 size={18} />
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="p-6 flex-1 flex flex-col">
          <div className="flex gap-4 mb-4">
             <div className="text-center bg-slate-50 rounded-2xl px-3 py-3 h-fit border border-slate-200 min-w-[70px]">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">{month}</span>
                <span className="block text-2xl font-extrabold text-slate-900 leading-none mt-1">{day}</span>
             </div>
             <div className="flex-1">
                {/* Visual Status Indicator Next to Title */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight group-hover:text-primary transition-colors line-clamp-2">
                            {event.title}
                        </h3>
                        {rsvpStatus && (
                            <span 
                                title={rsvpStatus === 'attending' ? 'Attending' : 'Interested'}
                                className={`inline-block w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse ${rsvpStatus === 'attending' ? 'bg-green-500' : 'bg-yellow-400'}`}
                            ></span>
                        )}
                    </div>
                </div>

                <p className="text-sm text-slate-500 mt-2 flex items-center gap-2 font-medium">
                  <Calendar size={14} className="text-primary" /> {time}
                </p>
                <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                  <MapPin size={14} className="text-primary" /> {event.location}
                </p>
                {/* Additional Category Display */}
                <p className="text-xs text-slate-400 mt-2 flex items-center gap-2">
                   <Tag size={12} /> {event.category}
                </p>
             </div>
          </div>

          <div className="mt-auto space-y-5">
             {/* Attendees & Price row */}
             <div className="flex items-center justify-between">
                <div className="flex -space-x-3 items-center">
                  {[1,2,3].map(i => (
                    <img key={i} className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-100 object-cover" src={`https://ui-avatars.com/api/?name=User+${i}&background=random`} alt="Attendee" />
                  ))}
                  <span className="text-xs text-slate-500 font-bold ml-4 bg-slate-100 px-2 py-1 rounded-md">
                    +{event.attendees > 3 ? event.attendees - 3 : 0} others
                  </span>
                </div>
                <span className="text-lg font-extrabold text-slate-900 bg-slate-50 px-3 py-1 rounded-lg">
                  {event.price || 'Free'}
                </span>
             </div>

             {/* Action Buttons Grid */}
             <div className="pt-5 border-t border-slate-100 grid grid-cols-4 gap-2">
                {/* RSVP Actions */}
                <button 
                  onClick={(e) => handleRsvpClick(e, 'attending')}
                  disabled={processing !== null}
                  className={`col-span-1 rounded-xl transition-all flex items-center justify-center py-3 hover:scale-105 active:scale-95 ${
                    rsvpStatus === 'attending' 
                      ? 'bg-green-600 text-white shadow-lg shadow-green-600/20' 
                      : 'bg-slate-50 text-slate-400 hover:bg-green-50 hover:text-green-600 border border-transparent hover:border-green-200'
                  }`}
                  title="Mark as Attending"
                >
                  {processing === 'attending' ? <Loader2 size={20} className="animate-spin" /> : <CheckCircle size={20} />}
                </button>
                
                <button 
                  onClick={(e) => handleRsvpClick(e, 'interested')}
                  disabled={processing !== null}
                  className={`col-span-1 rounded-xl transition-all flex items-center justify-center py-3 hover:scale-105 active:scale-95 ${
                    rsvpStatus === 'interested' 
                      ? 'bg-yellow-400 text-slate-900 shadow-lg shadow-yellow-400/20' 
                      : 'bg-slate-50 text-slate-400 hover:bg-yellow-50 hover:text-yellow-600 border border-transparent hover:border-yellow-200'
                  }`}
                  title="Mark as Interested"
                >
                   {processing === 'interested' ? <Loader2 size={20} className="animate-spin" /> : <Star size={20} fill={rsvpStatus === 'interested' ? "currentColor" : "none"} />}
                </button>

                {/* Utility Actions */}
                <button 
                  onClick={(e) => handleActionClick(e, 'calendar')}
                  className="col-span-1 py-3 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center hover:scale-105 active:scale-95 shadow-sm hover:shadow-indigo-500/30"
                  title="Add to Calendar"
                >
                   <CalendarPlus size={20} />
                </button>
                
                <button 
                  onClick={(e) => handleActionClick(e, 'share')}
                  className="col-span-1 py-3 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center hover:scale-105 active:scale-95 shadow-sm hover:shadow-slate-900/20"
                  title="Share Event"
                >
                   <ArrowUpRight size={20} />
                </button>
             </div>
          </div>
        </div>
    </div>
  );
};

export default EventCard;