import { User, UserRole, Event, Vendor, EventChatMessage } from '../types';
import { MOCK_EVENTS, MOCK_VENDORS, DASHBOARD_DATA, VENDOR_STATS, VENDOR_REQUESTS, PLANNER_PROJECTS } from './mockData';

// --- Database Configuration ---

const DB_KEYS = {
  USERS: 'eventide_users',
  EVENTS: 'eventide_events',
  VENDORS: 'eventide_vendors',
  SESSION: 'eventide_session',
  // New mutable collections
  VENDOR_DATA: 'eventide_vendor_data', // Stats & Requests
  PLANNER_DATA: 'eventide_planner_data', // Projects & Alerts
  CLIENT_DATA: 'eventide_client_data', // Tasks, Budget & RSVPs
  EVENT_CHATS: 'eventide_event_chats' // Chat messages per event
};

const CHANNEL_NAME = 'eventide_realtime_sync';

// --- Realtime Engine ---

class RealtimeEngine {
  private channel: BroadcastChannel;
  private listeners: Map<string, Function[]>;

  constructor() {
    this.channel = new BroadcastChannel(CHANNEL_NAME);
    this.listeners = new Map();

    // Listen for messages from other tabs
    this.channel.onmessage = (event) => {
      const { type, payload } = event.data;
      this.notifyLocalListeners(type, payload);
    };
  }

  // Subscribe to updates for a specific event type
  subscribe(eventType: string, callback: (payload: any) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)?.push(callback);

    // Return unsubscribe function
    return () => {
      const list = this.listeners.get(eventType);
      if (list) {
        this.listeners.set(eventType, list.filter(cb => cb !== callback));
      }
    };
  }

  // Publish event to local listeners AND other tabs
  publish(eventType: string, payload: any) {
    this.notifyLocalListeners(eventType, payload);
    this.channel.postMessage({ type: eventType, payload });
  }

  private notifyLocalListeners(eventType: string, payload: any) {
    const list = this.listeners.get(eventType);
    if (list) {
      list.forEach(cb => cb(payload));
    }
  }
}

const realtime = new RealtimeEngine();

// --- Backend Implementation ---

const getFromDB = (key: string, defaultVal: any) => {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : defaultVal;
};

const saveToDB = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const Backend = {
  // Initialize DB with seed data if empty
  init: () => {
    // Static Data & Migration Check
    const existingUsers = getFromDB(DB_KEYS.USERS, []);
    const existingEvents = getFromDB(DB_KEYS.EVENTS, []);
    const existingVendors = getFromDB(DB_KEYS.VENDORS, []);

    // Seed Users
    if (existingUsers.length === 0 || !existingUsers[0].password) {
      const SEED_USERS: User[] = [
        { 
          id: 'u1', 
          name: 'Liam Johnson', 
          role: UserRole.CLIENT, 
          avatar: 'https://ui-avatars.com/api/?name=Liam+Johnson&background=0D8ABC&color=fff', 
          interests: ['Music', 'Tech'],
          email: 'liam@example.com',
          password: 'password123'
        },
        { 
          id: 'v1', 
          name: 'Elegant Eats Catering', 
          role: UserRole.VENDOR, 
          avatar: 'https://ui-avatars.com/api/?name=Elegant+Eats&background=EC4899&color=fff',
          loginId: 'ELEGANT-EATS',
          password: 'password123'
        },
        { 
          id: 'p1', 
          name: 'Sarah Planner', 
          role: UserRole.PLANNER, 
          avatar: 'https://ui-avatars.com/api/?name=Sarah+Planner&background=8B5CF6&color=fff',
          loginId: 'PL-99201',
          password: 'password123'
        }
      ];
      saveToDB(DB_KEYS.USERS, SEED_USERS);
      localStorage.removeItem(DB_KEYS.SESSION); // Clear stale session on re-seed
    }

    // Force Re-seed if data count is low (User has old mock data)
    if (existingEvents.length < 5) {
        saveToDB(DB_KEYS.EVENTS, MOCK_EVENTS);
    }
    if (existingVendors.length < 5) {
        saveToDB(DB_KEYS.VENDORS, MOCK_VENDORS);
    }

    // Mutable Dashboard Data (Seeding)
    if (!localStorage.getItem(DB_KEYS.VENDOR_DATA)) {
      saveToDB(DB_KEYS.VENDOR_DATA, {
        stats: VENDOR_STATS,
        requests: VENDOR_REQUESTS,
        metrics: { revenue: 18450, bookings: 8, views: 1240 },
        availability: [] // Blocked dates
      });
    } else {
        // Ensure availability field exists for existing users
        const vData = getFromDB(DB_KEYS.VENDOR_DATA, {});
        if (!vData.availability) {
            vData.availability = [];
            saveToDB(DB_KEYS.VENDOR_DATA, vData);
        }
    }

    if (!localStorage.getItem(DB_KEYS.PLANNER_DATA)) {
      saveToDB(DB_KEYS.PLANNER_DATA, {
        projects: PLANNER_PROJECTS,
        alerts: [
          { id: 1, text: 'Catering contract pending approval for Golden Jubilee.', time: '10:00 AM', type: 'warning' },
          { id: 2, text: 'Venue deposit confirmed for Tech Start Launch.', time: '09:15 AM', type: 'success' }
        ]
      });
    }

    if (!localStorage.getItem(DB_KEYS.CLIENT_DATA)) {
      saveToDB(DB_KEYS.CLIENT_DATA, {
        metrics: DASHBOARD_DATA,
        tasks: [
           { id: 1, title: 'Book Photographer', status: 'Completed', date: 'Oct 20' },
           { id: 2, title: 'Finalize Menu', status: 'In Progress', date: 'Nov 01' },
           { id: 3, title: 'Send Invitations', status: 'Pending', date: 'Nov 05' },
        ],
        rsvps: {} // { eventId: 'attending' | 'interested' }
      });
    }

    // Seed some chat messages
    if (!localStorage.getItem(DB_KEYS.EVENT_CHATS)) {
      saveToDB(DB_KEYS.EVENT_CHATS, {
        '1': [ // Chat for Event 1
          { id: 'm1', eventId: '1', userId: 'u2', userName: 'Sofia', userAvatar: 'https://ui-avatars.com/api/?name=Sofia&background=random', text: 'Anyone driving from downtown?', timestamp: new Date(Date.now() - 86400000).toISOString() },
          { id: 'm2', eventId: '1', userId: 'u3', userName: 'Marcus', userAvatar: 'https://ui-avatars.com/api/?name=Marcus&background=random', text: 'I am! Have 2 seats open.', timestamp: new Date(Date.now() - 80000000).toISOString() }
        ]
      });
    }
  },

  Auth: {
    login: async (role: UserRole, identifier: string, secret: string): Promise<User> => {
      await new Promise(resolve => setTimeout(resolve, 800)); // Sim delay
      
      // strict validation
      if (!identifier || !secret) {
        throw new Error('Please enter both User ID/Email and Password.');
      }

      const users = getFromDB(DB_KEYS.USERS, []);
      
      const user = users.find((u: User) => {
        if (u.role !== role) return false;
        
        // Match logic based on role
        if (role === UserRole.CLIENT) {
           return u.email?.toLowerCase() === identifier.toLowerCase();
        } else {
           // For Vendor/Planner, match loginId
           return u.loginId === identifier;
        }
      });

      if (!user) {
        throw new Error('User not found. Please check your credentials.');
      }

      if (user.password !== secret) {
        throw new Error('Incorrect password.');
      }

      localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(user));
      return user;
    },

    register: async (userProfile: Partial<User>): Promise<User> => {
      await new Promise(resolve => setTimeout(resolve, 800));

      if (!userProfile.email || !userProfile.password || !userProfile.name) {
        throw new Error('Please fill in all required fields.');
      }

      const users = getFromDB(DB_KEYS.USERS, []);
      
      // Check for existing user
      const existing = users.find((u: User) => u.email === userProfile.email);
      if (existing) {
        throw new Error('User already exists with this email.');
      }

      const newUser: User = {
        id: `u-${Date.now()}`,
        name: userProfile.name,
        email: userProfile.email,
        password: userProfile.password,
        role: userProfile.role || UserRole.CLIENT, // Default to client if not specified
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.name)}&background=random`,
        interests: [],
        loginId: userProfile.role !== UserRole.CLIENT ? userProfile.email.split('@')[0].toUpperCase() : undefined
      };

      users.push(newUser);
      saveToDB(DB_KEYS.USERS, users);
      
      // Auto login
      localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(newUser));
      return newUser;
    },

    logout: async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      localStorage.removeItem(DB_KEYS.SESSION);
    },

    getSession: (): User | null => {
      const session = localStorage.getItem(DB_KEYS.SESSION);
      return session ? JSON.parse(session) : null;
    },

    recoverPassword: async (identifier: string): Promise<void> => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      // Mock logic: Always succeed if the field is not empty to prevent user enumeration,
      // or strictly check if we want to simulate a real backend search.
      if (!identifier) throw new Error("Please enter your email or ID.");
      // In a real app, this would send an email.
      return; 
    },

    updateProfile: async (userId: string, updates: Partial<User>): Promise<User> => {
       await new Promise(resolve => setTimeout(resolve, 800));
       
       const users = getFromDB(DB_KEYS.USERS, []);
       const userIndex = users.findIndex((u: User) => u.id === userId);
       
       if (userIndex === -1) throw new Error("User not found");

       const updatedUser = { ...users[userIndex], ...updates };
       users[userIndex] = updatedUser;
       
       saveToDB(DB_KEYS.USERS, users);
       
       // Update session if it's the current user
       const session = localStorage.getItem(DB_KEYS.SESSION);
       if (session) {
         const sessionUser = JSON.parse(session);
         if (sessionUser.id === userId) {
            localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(updatedUser));
         }
       }
       
       return updatedUser;
    }
  },

  // --- Realtime Data Service ---
  API: {
    // 1. Generic Event Subscription
    subscribe: (channel: 'VENDOR' | 'PLANNER' | 'CLIENT' | 'CHAT', callback: (data: any) => void) => {
      return realtime.subscribe(`${channel}_UPDATE`, callback);
    },

    // 2. Client API
    getClientDashboard: async () => {
       await new Promise(resolve => setTimeout(resolve, 300));
       const data = getFromDB(DB_KEYS.CLIENT_DATA, { metrics: [], tasks: [], rsvps: {} });
       return { metrics: data.metrics, upcomingTasks: data.tasks, rsvps: data.rsvps };
    },

    getUser: async (id: string): Promise<User | null> => {
      await new Promise(resolve => setTimeout(resolve, 400));
      const users = getFromDB(DB_KEYS.USERS, []);
      const user = users.find((u: User) => u.id === id);
      return user || null;
    },

    updateRsvp: async (eventId: string, status: 'attending' | 'interested' | null) => {
      const data = getFromDB(DB_KEYS.CLIENT_DATA, { metrics: [], tasks: [], rsvps: {} });
      if (!data.rsvps) data.rsvps = {}; // Safety check for legacy data
      
      if (status === null) {
        delete data.rsvps[eventId];
      } else {
        data.rsvps[eventId] = status;
      }
      saveToDB(DB_KEYS.CLIENT_DATA, data);
      realtime.publish('CLIENT_UPDATE', data);
      return data.rsvps;
    },

    addTask: async (taskTitle: string) => {
      const data = getFromDB(DB_KEYS.CLIENT_DATA, {});
      const newTask = { id: Date.now(), title: taskTitle, status: 'Pending', date: 'Today' };
      data.tasks = [newTask, ...data.tasks];
      saveToDB(DB_KEYS.CLIENT_DATA, data);
      realtime.publish('CLIENT_UPDATE', data); // Notify listeners
      return newTask;
    },

    // 3. Vendor API
    getVendorDashboard: async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return getFromDB(DB_KEYS.VENDOR_DATA, {});
    },

    updateVendorAvailability: async (blockedDates: string[]) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const data = getFromDB(DB_KEYS.VENDOR_DATA, {});
      data.availability = blockedDates;
      saveToDB(DB_KEYS.VENDOR_DATA, data);
      realtime.publish('VENDOR_UPDATE', data);
      return data;
    },

    getVendors: async (): Promise<Vendor[]> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return getFromDB(DB_KEYS.VENDORS, MOCK_VENDORS);
    },

    respondToBooking: async (requestId: number, status: 'accepted' | 'declined') => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const data = getFromDB(DB_KEYS.VENDOR_DATA, {});
      
      // Update logic
      data.requests = data.requests.filter((r: any) => r.id !== requestId);
      
      if (status === 'accepted') {
        data.metrics.bookings += 1;
        // Simulate revenue bump
        data.metrics.revenue += Math.floor(Math.random() * 2000) + 500;
        
        // Add to recent stats
        const today = new Date().toLocaleDateString('en-US', { weekday: 'short' });
        const statIdx = data.stats.findIndex((s: any) => s.name === today);
        if (statIdx >= 0) {
           data.stats[statIdx].income += 1500;
        }
      }

      saveToDB(DB_KEYS.VENDOR_DATA, data);
      realtime.publish('VENDOR_UPDATE', data); // Broadcast change
      return data;
    },

    // 4. Planner API
    getPlannerDashboard: async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return getFromDB(DB_KEYS.PLANNER_DATA, {});
    },

    createProject: async (projectDetails: any) => {
      await new Promise(resolve => setTimeout(resolve, 600));
      const data = getFromDB(DB_KEYS.PLANNER_DATA, {});
      const newProject = {
        id: Date.now(),
        name: projectDetails.name,
        client: projectDetails.client,
        status: 'Planning',
        progress: 0,
        date: projectDetails.date
      };
      
      data.projects = [newProject, ...data.projects];
      // Add a notification alert
      data.alerts = [{ id: Date.now(), text: `New Project "${newProject.name}" started.`, time: 'Just now', type: 'success' }, ...data.alerts];
      
      saveToDB(DB_KEYS.PLANNER_DATA, data);
      realtime.publish('PLANNER_UPDATE', data);
      return data;
    },

    // 5. Event Management (New)
    getEvent: async (id: string): Promise<Event | undefined> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const events = getFromDB(DB_KEYS.EVENTS, MOCK_EVENTS);
      return events.find((e: Event) => e.id === id);
    },

    getEvents: async (): Promise<Event[]> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return getFromDB(DB_KEYS.EVENTS, MOCK_EVENTS);
    },

    updateEvent: async (id: string, updates: Partial<Event>) => {
       await new Promise(resolve => setTimeout(resolve, 500));
       const events = getFromDB(DB_KEYS.EVENTS, MOCK_EVENTS);
       const index = events.findIndex((e: Event) => e.id === id);
       if (index !== -1) {
          events[index] = { ...events[index], ...updates };
          saveToDB(DB_KEYS.EVENTS, events);
          return events[index];
       }
       throw new Error('Event not found');
    },

    cancelEvent: async (id: string) => {
       await new Promise(resolve => setTimeout(resolve, 500));
       let events = getFromDB(DB_KEYS.EVENTS, MOCK_EVENTS);
       events = events.filter((e: Event) => e.id !== id);
       saveToDB(DB_KEYS.EVENTS, events);
    },

    // 6. Chat API
    Chat: {
      getMessages: async (eventId: string): Promise<EventChatMessage[]> => {
        // No simulated delay for chat to feel snappy
        const allChats = getFromDB(DB_KEYS.EVENT_CHATS, {});
        return allChats[eventId] || [];
      },
      
      sendMessage: async (eventId: string, text: string): Promise<EventChatMessage> => {
        const session = localStorage.getItem(DB_KEYS.SESSION);
        const user = session ? JSON.parse(session) : { id: 'anon', name: 'Anonymous', avatar: 'https://ui-avatars.com/api/?name=A' };

        const allChats = getFromDB(DB_KEYS.EVENT_CHATS, {});
        const currentMessages = allChats[eventId] || [];
        
        const newMessage: EventChatMessage = {
          id: `msg-${Date.now()}`,
          eventId,
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
          text,
          timestamp: new Date().toISOString()
        };

        allChats[eventId] = [...currentMessages, newMessage];
        saveToDB(DB_KEYS.EVENT_CHATS, allChats);
        
        // Publish update specifically for chat
        realtime.publish('CHAT_UPDATE', { eventId, message: newMessage });
        return newMessage;
      }
    }
  }
};