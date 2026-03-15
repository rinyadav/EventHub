-- Create user role enum
CREATE TYPE public.user_role AS ENUM ('user', 'organizer', 'admin');

-- Create event category enum
CREATE TYPE public.event_category AS ENUM ('music', 'sports', 'technology', 'business', 'arts', 'food', 'education', 'other');

-- Create booking status enum
CREATE TYPE public.booking_status AS ENUM ('confirmed', 'cancelled');

-- Create profiles table
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  email text,
  phone text,
  role public.user_role NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create events table
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id text UNIQUE NOT NULL DEFAULT 'EVT-' || substring(gen_random_uuid()::text, 1, 8),
  organizer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  image_url text,
  category public.event_category NOT NULL,
  event_date timestamptz NOT NULL,
  location text NOT NULL,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  total_tickets integer NOT NULL CHECK (total_tickets > 0),
  available_tickets integer NOT NULL CHECK (available_tickets >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT available_tickets_check CHECK (available_tickets <= total_tickets)
);

-- Create bookings table
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id text UNIQUE NOT NULL DEFAULT 'BKG-' || substring(gen_random_uuid()::text, 1, 8),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity > 0),
  total_price numeric(10, 2) NOT NULL CHECK (total_price >= 0),
  status public.booking_status NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_events_organizer ON public.events(organizer_id);
CREATE INDEX idx_events_category ON public.events(category);
CREATE INDEX idx_events_date ON public.events(event_date);
CREATE INDEX idx_bookings_user ON public.bookings(user_id);
CREATE INDEX idx_bookings_event ON public.bookings(event_id);

-- Create helper function to check admin role
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;

-- Create helper function to check organizer role
CREATE OR REPLACE FUNCTION is_organizer(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role IN ('organizer'::user_role, 'admin'::user_role)
  );
$$;

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
  username_value text;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  
  -- Extract username from email (remove @miaoda.com)
  username_value := REPLACE(NEW.email, '@miaoda.com', '');
  
  -- Insert profile with first user as admin
  INSERT INTO public.profiles (id, username, email, phone, role)
  VALUES (
    NEW.id,
    username_value,
    NEW.email,
    NEW.phone,
    CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'user'::public.user_role END
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user confirmation
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_new_user();

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Admins have full access to profiles" ON profiles
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM (SELECT role FROM profiles WHERE id = auth.uid()));

-- Public profiles view
CREATE VIEW public_profiles AS
  SELECT id, username, role FROM profiles;

-- Events policies
CREATE POLICY "Anyone can view events" ON events
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Organizers can create events" ON events
  FOR INSERT TO authenticated 
  WITH CHECK (is_organizer(auth.uid()) AND organizer_id = auth.uid());

CREATE POLICY "Organizers can update their own events" ON events
  FOR UPDATE TO authenticated 
  USING (organizer_id = auth.uid() OR is_admin(auth.uid()))
  WITH CHECK (organizer_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Organizers can delete their own events" ON events
  FOR DELETE TO authenticated 
  USING (organizer_id = auth.uid() OR is_admin(auth.uid()));

-- Bookings policies
CREATE POLICY "Users can view their own bookings" ON bookings
  FOR SELECT TO authenticated 
  USING (user_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Users can create bookings" ON bookings
  FOR INSERT TO authenticated 
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own bookings" ON bookings
  FOR UPDATE TO authenticated 
  USING (user_id = auth.uid() OR is_admin(auth.uid()))
  WITH CHECK (user_id = auth.uid() OR is_admin(auth.uid()));

-- Create storage bucket for event images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('app-a9yx4kegwsg1_event_images', 'app-a9yx4kegwsg1_event_images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for event images
CREATE POLICY "Anyone can view event images" ON storage.objects
  FOR SELECT USING (bucket_id = 'app-a9yx4kegwsg1_event_images');

CREATE POLICY "Organizers can upload event images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'app-a9yx4kegwsg1_event_images' 
    AND is_organizer(auth.uid())
  );

CREATE POLICY "Organizers can update their event images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'app-a9yx4kegwsg1_event_images'
    AND is_organizer(auth.uid())
  );

CREATE POLICY "Organizers can delete their event images" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'app-a9yx4kegwsg1_event_images'
    AND is_organizer(auth.uid())
  );