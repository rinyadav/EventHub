export type UserRole = 'user' | 'organizer' | 'admin';

export type EventCategory = 'music' | 'sports' | 'technology' | 'business' | 'arts' | 'food' | 'education' | 'other';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Profile {
  id: string;
  username: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  event_id: string;
  organizer_id: string;
  title: string;
  description: string;
  image_url: string | null;
  category: EventCategory;
  event_date: string;
  location: string;
  price: number;
  total_tickets: number;
  available_tickets: number;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_id: string;
  user_id: string;
  event_id: string;
  quantity: number;
  total_price: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

export interface BookingWithEvent extends Booking {
  event: Event;
}

export interface EventWithOrganizer extends Event {
  organizer: {
    username: string;
    role: UserRole;
  };
}

export interface CreateEventInput {
  title: string;
  description: string;
  image_url: string | null;
  category: EventCategory;
  event_date: string;
  location: string;
  price: number;
  total_tickets: number;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  image_url?: string | null;
  category?: EventCategory;
  event_date?: string;
  location?: string;
  price?: number;
  total_tickets?: number;
}

export interface CreateBookingInput {
  event_id: string;
  quantity: number;
  total_price: number;
}

export interface EventFilters {
  category?: EventCategory;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface DashboardStats {
  totalEvents: number;
  totalUsers: number;
  totalBookings: number;
  totalRevenue: number;
}
