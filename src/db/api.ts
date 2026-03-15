import { supabase } from './supabase';
import type {
  Profile,
  Event,
  Booking,
  BookingWithEvent,
  EventWithOrganizer,
  CreateEventInput,
  UpdateEventInput,
  CreateBookingInput,
  EventFilters,
  DashboardStats,
} from '@/types';

// Profile API
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Event API
export async function getEvents(filters?: EventFilters): Promise<Event[]> {
  let query = supabase
    .from('events')
    .select('*')
    .order('event_date', { ascending: true });

  if (filters?.category) {
    query = query.eq('category', filters.category);
  }

  if (filters?.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,location.ilike.%${filters.search}%`);
  }

  if (filters?.startDate) {
    query = query.gte('event_date', filters.startDate);
  }

  if (filters?.endDate) {
    query = query.lte('event_date', filters.endDate);
  }

  const { data, error } = await query;

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getEvent(eventId: string): Promise<EventWithOrganizer | null> {
  const { data, error } = await supabase
    .from('events')
    .select(`
      *,
      organizer:profiles!organizer_id(username, role)
    `)
    .eq('id', eventId)
    .maybeSingle();

  if (error) throw error;
  return data as EventWithOrganizer | null;
}

export async function getEventsByOrganizer(organizerId: string): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('organizer_id', organizerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createEvent(input: CreateEventInput, organizerId: string): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .insert({
      ...input,
      organizer_id: organizerId,
      available_tickets: input.total_tickets,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateEvent(eventId: string, updates: UpdateEventInput): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .update(updates)
    .eq('id', eventId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteEvent(eventId: string): Promise<void> {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId);

  if (error) throw error;
}

// Booking API
export async function getBookingsByUser(userId: string): Promise<BookingWithEvent[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      event:events(*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data as BookingWithEvent[] : [];
}

export async function getAllBookings(): Promise<BookingWithEvent[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      event:events(*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data as BookingWithEvent[] : [];
}

export async function createBooking(input: CreateBookingInput, userId: string): Promise<Booking> {
  // Start a transaction-like operation
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('available_tickets')
    .eq('id', input.event_id)
    .maybeSingle();

  if (eventError) throw eventError;
  if (!event) throw new Error('Event not found');
  if (event.available_tickets < input.quantity) {
    throw new Error('Not enough tickets available');
  }

  // Create booking
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .insert({
      ...input,
      user_id: userId,
    })
    .select()
    .single();

  if (bookingError) throw bookingError;

  // Update available tickets
  const { error: updateError } = await supabase
    .from('events')
    .update({
      available_tickets: event.available_tickets - input.quantity,
    })
    .eq('id', input.event_id);

  if (updateError) throw updateError;

  return booking;
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  // Get booking details
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .select('*, event:events(available_tickets)')
    .eq('id', bookingId)
    .maybeSingle();

  if (bookingError) throw bookingError;
  if (!booking) throw new Error('Booking not found');

  // Update booking status
  const { data: updatedBooking, error: updateError } = await supabase
    .from('bookings')
    .update({ status: 'cancelled' })
    .eq('id', bookingId)
    .select()
    .single();

  if (updateError) throw updateError;

  // Restore available tickets
  const { error: restoreError } = await supabase
    .from('events')
    .update({
      available_tickets: (booking.event as any).available_tickets + booking.quantity,
    })
    .eq('id', booking.event_id);

  if (restoreError) throw restoreError;

  return updatedBooking;
}

// Admin Dashboard Stats
export async function getDashboardStats(): Promise<DashboardStats> {
  const [eventsResult, usersResult, bookingsResult] = await Promise.all([
    supabase.from('events').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('bookings').select('total_price'),
  ]);

  const totalEvents = eventsResult.count || 0;
  const totalUsers = usersResult.count || 0;
  const bookings = Array.isArray(bookingsResult.data) ? bookingsResult.data : [];
  const totalBookings = bookings.length;
  const totalRevenue = bookings.reduce((sum, b) => sum + Number(b.total_price), 0);

  return {
    totalEvents,
    totalUsers,
    totalBookings,
    totalRevenue,
  };
}
