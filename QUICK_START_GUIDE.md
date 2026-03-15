# EventHub Platform - Quick Start Guide

## 🚀 Getting Started

### First Time Setup
1. Open the application
2. Click "Sign up" to create an account
3. Choose your role:
   - **Event Attendee** - For booking tickets
   - **Event Organizer** - For creating events
   - **Platform Admin** - For managing the platform
4. After signup, you'll be redirected to login
5. Sign in and you'll be taken to your role-specific dashboard

## 👥 User Roles & Access

### Event Attendee (User)
**Dashboard**: `/dashboard`
- ✅ Browse all events on homepage
- ✅ Search and filter events by category
- ✅ View event details
- ✅ Book tickets with mock payment
- ✅ View booking history
- ✅ Cancel bookings
- ✅ Download QR code tickets

### Event Organizer
**Dashboard**: `/organizer`
- ✅ Everything a User can do, PLUS:
- ✅ Create new events
- ✅ Upload event images (auto-compressed to 1MB)
- ✅ Edit event details
- ✅ Delete events
- ✅ Set ticket prices and limits
- ✅ Track available tickets

### Platform Admin
**Dashboard**: `/admin`
- ✅ Everything an Organizer can do, PLUS:
- ✅ View platform analytics
- ✅ See revenue and booking charts
- ✅ Manage all users
- ✅ Change user roles
- ✅ View platform statistics

## 🎯 Key Features

### Event Management
- **Categories**: Music, Sports, Technology, Arts, Food, Business
- **Real-time Inventory**: Ticket count decreases with each booking
- **Overbooking Prevention**: Can't book when tickets reach zero
- **Image Upload**: Automatic compression for images over 1MB

### Booking System
- **Unique Booking IDs**: Every booking gets a unique identifier
- **Status Tracking**: Confirmed or Cancelled status
- **QR Code Tickets**: Generate QR codes for confirmed bookings
- **Mock Payment**: Stripe-style payment interface

### User Interface
- **Dark/Light Mode**: Toggle theme with button in sidebar
- **Glassmorphism**: Premium glass effects throughout
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Color Scheme**: Electric purple and cyan accents

## 📱 Navigation

### Public Pages
- `/` - Landing page with hero and event listing
- `/login` - Sign in page
- `/signup` - Create account page
- `/events/:id` - Event details and booking

### Protected Pages (Require Login)
- `/dashboard` - User booking history
- `/organizer` - Organizer event management (organizer/admin only)
- `/admin` - Admin control panel (admin only)

## 🔐 Authentication Flow

### Signup Process
1. Enter username (letters, numbers, underscore only)
2. Enter password (minimum 6 characters)
3. Confirm password
4. Select role (User, Organizer, or Admin)
5. Click "Sign Up"
6. Redirected to login page

### Login Process
1. Enter username
2. Enter password
3. Click "Sign In"
4. **Automatic Redirection**:
   - Admin → Admin Dashboard (`/admin`)
   - Organizer → Organizer Dashboard (`/organizer`)
   - User → User Dashboard (`/dashboard`)

### Logout
- Click logout button in sidebar
- Redirected to landing page

## 🎨 Design System

### Colors
- **Primary**: Electric Purple (#A855F7)
- **Secondary**: Cyan (#22D3EE)
- **Background**: Dark charcoal with gradients
- **Accents**: Glassmorphism effects

### Components
- **Cards**: Glass effect with backdrop blur
- **Buttons**: Hover glow effects
- **Forms**: Floating labels with validation
- **Tables**: Responsive with status badges
- **Charts**: Recharts for analytics

## 🛠️ Technical Details

### Database Tables
1. **profiles** - User accounts with roles
2. **events** - Event listings with inventory
3. **bookings** - Ticket bookings with status

### Storage
- **Bucket**: `app-a9yx4kegwsg1_event_images`
- **Max Size**: 1MB (auto-compressed)
- **Formats**: JPEG, PNG, WEBP

### Security
- **RLS Policies**: Row-level security on all tables
- **Role-Based Access**: Frontend and backend validation
- **Route Guards**: Prevent unauthorized access

## 📊 Testing Checklist

### Test User Role
- [ ] Sign up as Event Attendee
- [ ] Login and verify redirect to `/dashboard`
- [ ] Browse events on homepage
- [ ] Book a ticket
- [ ] View booking in dashboard
- [ ] Cancel booking
- [ ] Verify can't access `/organizer` or `/admin`

### Test Organizer Role
- [ ] Sign up as Event Organizer
- [ ] Login and verify redirect to `/organizer`
- [ ] Create a new event
- [ ] Upload event image
- [ ] Edit event details
- [ ] Delete event
- [ ] Book a ticket as organizer
- [ ] Verify can't access `/admin`

### Test Admin Role
- [ ] Sign up as Platform Admin
- [ ] Login and verify redirect to `/admin`
- [ ] View analytics dashboard
- [ ] Check user management table
- [ ] Change a user's role
- [ ] Create an event
- [ ] Book a ticket
- [ ] Verify access to all pages

## 🐛 Troubleshooting

### Issue: Not redirected after login
**Solution**: Wait 1-2 seconds for profile to load

### Issue: Can't create events
**Solution**: Make sure you're logged in as Organizer or Admin

### Issue: Can't access admin dashboard
**Solution**: You need admin role - check your role in signup

### Issue: Image upload fails
**Solution**: Check file size (max 1MB) and format (JPEG/PNG/WEBP)

### Issue: Can't book tickets
**Solution**: Check if tickets are still available (not sold out)

## 📞 Support

For detailed testing instructions, see `ROLE_TESTING_GUIDE.md`

---

**Built with**: React, TypeScript, Tailwind CSS, shadcn/ui, Supabase
**Version**: 1.0.0
**Last Updated**: 2026-03-15
