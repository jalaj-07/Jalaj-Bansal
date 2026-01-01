
import { Event, Vendor, DashboardMetric } from '../types';

export const MOCK_EVENTS: Event[] = [
  // Music Events
  {
    id: '1',
    title: 'Sunset Jazz Festival',
    description: 'An evening of smooth jazz and fine wine by the riverside. Experience world-class musicians under the stars in a relaxed atmosphere.',
    date: '2023-11-15T18:00:00',
    location: 'Riverfront Park, Austin',
    imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=1000',
    attendees: 1240,
    category: 'Music',
    organizer: 'City Arts Council',
    organizerContact: { email: 'events@cityarts.org', phone: '+1 512-555-0101', website: 'www.cityarts.org' },
    price: '₹450',
    coordinates: { lat: 30.2672, lng: -97.7431 }
  },
  {
    id: '5',
    title: 'Electric Daisy Carnival',
    description: 'The ultimate electronic music festival featuring top DJs from around the globe. Neon lights, massive stages, and unforgettable beats.',
    date: '2023-12-10T20:00:00',
    location: 'Motor Speedway, Las Vegas',
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1000',
    attendees: 15000,
    category: 'Music',
    organizer: 'Insomniac',
    organizerContact: { email: 'info@insomniac.com', website: 'www.insomniac.com' },
    price: '₹8,500',
    coordinates: { lat: 36.2723, lng: -115.0104 }
  },
  {
    id: '6',
    title: 'Indie Rock Night',
    description: 'Discover the best local indie bands at the legendary Basement Club. Intimate vibes and raw talent.',
    date: '2023-11-28T21:00:00',
    location: 'The Basement, Nashville',
    imageUrl: 'https://images.unsplash.com/photo-1459749411177-0473ef716175?auto=format&fit=crop&q=80&w=1000',
    attendees: 150,
    category: 'Music',
    organizer: 'Indie Finders',
    organizerContact: { email: 'bookings@indiefinders.com', phone: '+1 615-555-0199' },
    price: '₹200',
    coordinates: { lat: 36.1627, lng: -86.7816 }
  },
  {
    id: '14',
    title: 'Symphony in the Park',
    description: 'A free classical music concert performed by the National Symphony Orchestra. Bring a picnic blanket!',
    date: '2023-11-12T17:00:00',
    location: 'Hyde Park, London',
    imageUrl: 'https://images.unsplash.com/photo-1465847899078-b413929f7120?auto=format&fit=crop&q=80&w=1000',
    attendees: 3000,
    category: 'Music',
    organizer: 'Royal Arts',
    price: 'Free',
    coordinates: { lat: 51.5072, lng: -0.1657 }
  },
  {
    id: '15',
    title: 'Underground Techno Bunker',
    description: 'Deep bass and industrial vibes in a converted warehouse. Strictly 18+.',
    date: '2023-12-15T23:00:00',
    location: 'Warehouse 51, Berlin',
    imageUrl: 'https://images.unsplash.com/photo-1598387993441-a364f854c3e1?auto=format&fit=crop&q=80&w=1000',
    attendees: 800,
    category: 'Music',
    organizer: 'Techno Berlin',
    price: '₹1,200',
    coordinates: { lat: 52.5200, lng: 13.4050 }
  },
  
  // Tech Events
  {
    id: '2',
    title: 'Tech Innovators Summit',
    description: 'Networking for startups and investors. Join industry leaders for keynotes, workshops, and pitch sessions.',
    date: '2023-11-20T09:00:00',
    location: 'Convention Center, SF',
    imageUrl: 'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&q=80&w=1000',
    attendees: 5000,
    category: 'Tech',
    organizer: 'TechWorld',
    organizerContact: { email: 'contact@techworld.com', phone: '+1 415-555-0122' },
    price: '₹2,999',
    coordinates: { lat: 37.7841, lng: -122.4014 }
  },
  {
    id: '7',
    title: 'AI & Future of Work',
    description: 'A deep dive into how Artificial Intelligence is reshaping industries. Panel discussions with experts from Google and OpenAI.',
    date: '2023-12-01T10:00:00',
    location: 'TechHub, Bangalore',
    imageUrl: 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?auto=format&fit=crop&q=80&w=1000',
    attendees: 300,
    category: 'Tech',
    organizer: 'FutureSync',
    price: 'Free',
    coordinates: { lat: 12.9716, lng: 77.5946 }
  },
  {
    id: '8',
    title: 'Hackathon: Code for Good',
    description: '48-hour coding marathon to build solutions for non-profits. Free food, great prizes, and amazing community.',
    date: '2023-11-18T18:00:00',
    location: 'Impact Hub, Berlin',
    imageUrl: 'https://images.unsplash.com/photo-1504384308090-c54be3855833?auto=format&fit=crop&q=80&w=1000',
    attendees: 100,
    category: 'Tech',
    organizer: 'DevCommunity',
    price: 'Free',
    coordinates: { lat: 52.5200, lng: 13.4050 }
  },
  {
    id: '16',
    title: 'React Developers Meetup',
    description: 'Monthly meetup for React enthusiasts. Talks on React 19, Server Components, and performance optimization.',
    date: '2023-11-25T18:30:00',
    location: 'WeWork, Mumbai',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1000',
    attendees: 80,
    category: 'Tech',
    organizer: 'React Mumbai',
    price: 'Free',
    coordinates: { lat: 19.0760, lng: 72.8777 }
  },
  {
    id: '17',
    title: 'Blockchain Expo 2024',
    description: 'Explore the future of Web3, NFTs, and Decentralized Finance. 100+ exhibitors and speakers.',
    date: '2023-12-08T09:00:00',
    location: 'Dubai World Trade Centre',
    imageUrl: 'https://images.unsplash.com/photo-1516245834210-c4c14278733f?auto=format&fit=crop&q=80&w=1000',
    attendees: 12000,
    category: 'Tech',
    organizer: 'CryptoEvents',
    price: '₹5,000',
    coordinates: { lat: 25.2048, lng: 55.2708 }
  },

  // Social & Lifestyle
  {
    id: '3',
    title: 'Mountain Hiking Adventure',
    description: 'Group hike for beginners and intermediates. Enjoy breathtaking views and fresh air with a guided group.',
    date: '2023-11-25T07:00:00',
    location: 'Blue Ridge Mountains',
    imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=1000',
    attendees: 45,
    category: 'Social',
    organizer: 'Outdoor Club',
    organizerContact: { email: 'hike@outdoorclub.com' },
    price: 'Free',
    coordinates: { lat: 35.5951, lng: -82.5515 }
  },
  {
    id: '9',
    title: 'Sunday Morning Yoga',
    description: 'Rejuvenate your mind and body with a sunrise yoga session in the park. Bring your own mat.',
    date: '2023-11-19T06:30:00',
    location: 'Central Park, NY',
    imageUrl: 'https://images.unsplash.com/photo-1544367563-12123d8965cd?auto=format&fit=crop&q=80&w=1000',
    attendees: 60,
    category: 'Social',
    organizer: 'Zen Life',
    price: '₹100',
    coordinates: { lat: 40.785091, lng: -73.968285 }
  },
  {
    id: '10',
    title: 'Street Food Walk',
    description: 'Taste the best street food the city has to offer. Guided tour through hidden gems and famous stalls.',
    date: '2023-11-26T16:00:00',
    location: 'Old City, Delhi',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1000',
    attendees: 25,
    category: 'Social',
    organizer: 'Foodie Tours',
    price: '₹800',
    coordinates: { lat: 28.6139, lng: 77.2090 }
  },
  {
    id: '18',
    title: 'Pottery Workshop',
    description: 'Get your hands dirty and create your own ceramic mug. All materials provided.',
    date: '2023-11-22T14:00:00',
    location: 'Clay Studio, Portland',
    imageUrl: 'https://images.unsplash.com/photo-1520420097861-e4959843b682?auto=format&fit=crop&q=80&w=1000',
    attendees: 12,
    category: 'Social',
    organizer: 'Artisan Corner',
    price: '₹1,500',
    coordinates: { lat: 45.5152, lng: -122.6784 }
  },
  {
    id: '19',
    title: 'Book Club: Modern Classics',
    description: 'Discussing "The Midnight Library" by Matt Haig. Coffee and snacks provided.',
    date: '2023-11-30T18:00:00',
    location: 'City Library',
    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&q=80&w=1000',
    attendees: 15,
    category: 'Social',
    organizer: 'Literary Society',
    price: 'Free',
    coordinates: { lat: 40.7128, lng: -74.0060 }
  },

  // Wedding & Luxury
  {
    id: '4',
    title: 'Wedding Expo 2024',
    description: 'The biggest bridal show of the year. Meet vendors, taste cakes, and see the latest fashion trends.',
    date: '2023-12-05T10:00:00',
    location: 'Grand Hotel Ballroom',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1000',
    attendees: 800,
    category: 'Wedding',
    organizer: 'Elegant Events',
    organizerContact: { email: 'info@elegantevents.com', phone: '+1 212-555-0199', website: 'www.elegantevents.com' },
    price: '₹250',
    coordinates: { lat: 40.7128, lng: -74.0060 }
  },
  {
    id: '11',
    title: 'Luxury Floral Workshop',
    description: 'Learn the art of floral arrangement from celebrity florists. Create your own centerpiece to take home.',
    date: '2023-12-02T14:00:00',
    location: 'Botanical Gardens',
    imageUrl: 'https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&q=80&w=1000',
    attendees: 20,
    category: 'Wedding',
    organizer: 'Bloom & Co',
    price: '₹1,500',
    coordinates: { lat: 51.5074, lng: -0.1278 }
  },
  {
    id: '20',
    title: 'Bridal Fashion Week',
    description: 'Runway shows featuring the latest bridal collections from top designers.',
    date: '2023-12-12T19:00:00',
    location: 'Fashion Avenue, Milan',
    imageUrl: 'https://images.unsplash.com/photo-1596451190630-186aff535bf2?auto=format&fit=crop&q=80&w=1000',
    attendees: 500,
    category: 'Wedding',
    organizer: 'Milan Fashion Council',
    price: '₹12,000',
    coordinates: { lat: 45.4642, lng: 9.1900 }
  }
];

export const MOCK_VENDORS: Vendor[] = [
  // Catering
  {
    id: 'v1',
    name: 'Elegant Eats Catering',
    category: 'Catering',
    rating: 4.8,
    priceRange: '₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v4',
    name: 'Spice Route Kitchen',
    category: 'Catering',
    rating: 4.6,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1000',
    verified: false
  },
  {
    id: 'v5',
    name: 'Gourmet Bites',
    category: 'Catering',
    rating: 4.9,
    priceRange: '₹₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v14',
    name: 'Vegan Delights',
    category: 'Catering',
    rating: 4.7,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },

  // Decoration
  {
    id: 'v2',
    name: 'Dreamy Decors',
    category: 'Decoration',
    rating: 4.5,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v6',
    name: 'Luxe Events Styling',
    category: 'Decoration',
    rating: 4.7,
    priceRange: '₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0202128?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v15',
    name: 'Boho Chic Events',
    category: 'Decoration',
    rating: 4.3,
    priceRange: '₹',
    imageUrl: 'https://images.unsplash.com/photo-1530103862676-de3c9a59af38?auto=format&fit=crop&q=80&w=1000',
    verified: false
  },

  // Photography
  {
    id: 'v3',
    name: 'Focus Photography',
    category: 'Photography',
    rating: 4.9,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1000',
    verified: false
  },
  {
    id: 'v7',
    name: 'Golden Hour Studios',
    category: 'Photography',
    rating: 4.8,
    priceRange: '₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1520854221256-17451cc330e7?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v8',
    name: 'Cinematic Memories',
    category: 'Photography',
    rating: 4.5,
    priceRange: '₹₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v16',
    name: 'Pixel Perfect',
    category: 'Photography',
    rating: 4.2,
    priceRange: '₹',
    imageUrl: 'https://images.unsplash.com/photo-1554048612-387768052bf7?auto=format&fit=crop&q=80&w=1000',
    verified: false
  },

  // Planners
  {
    id: 'v9',
    name: 'Sarah Planner',
    category: 'Planners',
    rating: 5.0,
    priceRange: '₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v10',
    name: 'Occasions by Oliver',
    category: 'Planners',
    rating: 4.4,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1000',
    verified: false
  },
  {
    id: 'v17',
    name: 'Elite Weddings',
    category: 'Planners',
    rating: 4.9,
    priceRange: '₹₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1529634597503-139d372668ae?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },

  // Venues
  {
    id: 'v11',
    name: 'The Grand Ballroom',
    category: 'Venues',
    rating: 4.7,
    priceRange: '₹₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v12',
    name: 'Rustic Barn Estate',
    category: 'Venues',
    rating: 4.8,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v13',
    name: 'Skyline Rooftop',
    category: 'Venues',
    rating: 4.6,
    priceRange: '₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1514533450685-4493e01d1fdc?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v18',
    name: 'Secret Garden',
    category: 'Venues',
    rating: 4.5,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  
  // DJs & Music
  {
    id: 'v19',
    name: 'DJ Pulse',
    category: 'Music',
    rating: 4.8,
    priceRange: '₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&q=80&w=1000',
    verified: true
  },
  {
    id: 'v20',
    name: 'The Acoustic Duo',
    category: 'Music',
    rating: 4.9,
    priceRange: '₹₹₹',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1000',
    verified: true
  }
];

export const DASHBOARD_DATA: DashboardMetric[] = [
  { name: 'Budget Used', value: 65, color: '#4f46e5' },
  { name: 'Tasks Done', value: 40, color: '#ec4899' },
  { name: 'Guests RSVP', value: 85, color: '#10b981' },
];

export const MOCK_TASKS = [
  { id: 1, title: 'Book Photographer', status: 'Completed', date: 'Oct 20' },
  { id: 2, title: 'Finalize Menu', status: 'In Progress', date: 'Nov 01' },
  { id: 3, title: 'Send Invitations', status: 'Pending', date: 'Nov 05' },
];

// --- New Data for Roles ---

export const VENDOR_STATS = [
  { name: 'Mon', income: 4000 },
  { name: 'Tue', income: 3000 },
  { name: 'Wed', income: 2000 },
  { name: 'Thu', income: 2780 },
  { name: 'Fri', income: 1890 },
  { name: 'Sat', income: 6390 },
  { name: 'Sun', income: 3490 },
];

export const VENDOR_REQUESTS = [
  { id: 1, client: 'Sarah & Tom', event: 'Wedding', date: 'Dec 12, 2023', budget: '₹50,000' },
  { id: 2, client: 'TechCorp', event: 'Annual Gala', date: 'Jan 15, 2024', budget: '₹1,20,000' },
  { id: 3, client: 'Liam Johnson', event: 'Birthday Bash', date: 'Nov 28, 2023', budget: '₹25,000' },
];

export const PLANNER_PROJECTS = [
  { id: 1, name: 'Golden Jubilee', client: 'The Smiths', status: 'On Track', progress: 75, date: 'Dec 20' },
  { id: 2, name: 'Tech Start Launch', client: 'NexGen', status: 'At Risk', progress: 30, date: 'Jan 10' },
  { id: 3, name: 'Summer Music Fest', client: 'City Council', status: 'Planning', progress: 10, date: 'Jun 15' },
];