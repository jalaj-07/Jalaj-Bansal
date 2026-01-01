
export enum UserRole {
  CLIENT = 'CLIENT',
  PLANNER = 'PLANNER',
  VENDOR = 'VENDOR'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  interests?: string[];
  email?: string;
  loginId?: string;
  password?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  imageUrl: string;
  attendees: number;
  category: 'Music' | 'Tech' | 'Social' | 'Wedding';
  organizer: string;
  organizerContact?: {
    email?: string;
    phone?: string;
    website?: string;
  };
  price?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  rating: number;
  priceRange: string;
  imageUrl: string;
  verified: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: Date;
}

export interface EventChatMessage {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
}

export interface DashboardMetric {
  name: string;
  value: number;
  color: string;
}