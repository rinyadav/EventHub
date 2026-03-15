# Role-Based Authentication Testing Guide

## Overview
The EventHub platform implements a complete role-based authentication system with three distinct roles:
- **User**: Can browse events and book tickets
- **Organizer**: Can create and manage events, plus all user capabilities
- **Admin**: Full platform access including user management and analytics

## How to Test Role-Based Login

### Step 1: Create Admin Account
1. Navigate to the signup page at `/signup`
2. Enter username and password (minimum 6 characters)
3. **Select "Platform Admin"** role option (third option with shield icon)
4. Click "Sign Up"
5. You'll be redirected to the login page
6. Sign in with your credentials
7. **You will be automatically redirected to `/admin` (Admin Dashboard)**
8. Verify you see:
   - Admin Dashboard with analytics charts
   - User Management table
   - All three menu items: "My Bookings", "Organizer Dashboard", "Admin Dashboard"

### Step 2: Create Organizer Account
1. Sign out from the admin account
2. Go to signup page at `/signup`
3. Create a new account with different username
4. **Select "Event Organizer"** role option (second option with briefcase icon)
5. Click "Sign Up" → redirected to login page
6. Sign in with the new credentials
7. **You will be automatically redirected to `/organizer` (Organizer Dashboard)**
8. Verify you see:
   - Organizer Dashboard with event management
   - "Create Event" button
   - Two menu items: "My Bookings", "Organizer Dashboard"
   - No "Admin Dashboard" (restricted)

### Step 3: Create User Account
1. Sign out from the organizer account
2. Go to signup page at `/signup`
3. Create a new account with different username
4. **Select "Event Attendee"** role option (first option with user icon)
5. Click "Sign Up" → redirected to login page
6. Sign in with the new credentials
7. **You will be automatically redirected to `/dashboard` (User Dashboard)**
8. Verify you see:
   - User Dashboard with booking history
   - Only one menu item: "My Bookings"
   - No "Organizer Dashboard" (restricted)
   - No "Admin Dashboard" (restricted)

## Role-Based Redirection Flow

### After Signup
- All users are redirected to `/login` page
- Must sign in to access the platform

### After Login
- **Admin** → Redirected to `/admin` (Admin Dashboard)
- **Organizer** → Redirected to `/organizer` (Organizer Dashboard)
- **User** → Redirected to `/dashboard` (User Dashboard)

### Special Cases
- If user tries to access a protected page while logged out, they're redirected to login
- After login, they're sent to the page they originally tried to access (if authorized)
- If not authorized for that page, they're sent to their role's default dashboard

## Role Capabilities

### User Role (Event Attendee)
✅ Browse events on landing page
✅ View event details
✅ Book tickets with mock payment
✅ View booking history
✅ Cancel bookings
✅ Generate QR code tickets
❌ Cannot create events
❌ Cannot access organizer dashboard
❌ Cannot access admin dashboard

### Organizer Role (Event Organizer)
✅ All User capabilities
✅ Create new events
✅ Upload event images (1MB limit, auto-compression)
✅ Edit own events
✅ Delete own events
✅ Set ticket pricing and limits
✅ View organizer dashboard
❌ Cannot access admin dashboard
❌ Cannot manage other users

### Admin Role (Platform Admin)
✅ All Organizer capabilities
✅ Access admin dashboard
✅ View platform analytics (revenue, bookings, events)
✅ View charts and statistics
✅ Manage all users
✅ Change user roles
✅ View all bookings
✅ Moderate all events

## Testing Role Restrictions

### Test Organizer Access
1. Login as a User (not organizer)
2. Try to navigate to `/organizer`
3. You should see: "You need organizer access to view this page"
4. You'll remain on the organizer page but with the error message

### Test Admin Access
1. Login as a User or Organizer (not admin)
2. Try to navigate to `/admin`
3. You should see: "You need admin access to view this page"
4. You'll remain on the admin page but with the error message

### Test Navigation Menu
1. Login as each role type
2. Check the sidebar navigation
3. Verify only authorized menu items appear:
   - **User**: Only "My Bookings"
   - **Organizer**: "My Bookings" + "Organizer Dashboard"
   - **Admin**: All three dashboards

## Complete Testing Workflow

### 1. Test Admin Flow
```
Signup (admin role) → Login → Auto-redirect to /admin
→ View analytics → Manage users → Create event → Book ticket
```

### 2. Test Organizer Flow
```
Signup (organizer role) → Login → Auto-redirect to /organizer
→ Create event → Upload image → Edit event → Book own event
```

### 3. Test User Flow
```
Signup (user role) → Login → Auto-redirect to /dashboard
→ Browse events → Book ticket → View booking → Cancel booking
```

### 4. Test Role Upgrade
```
Login as Admin → Go to Admin Dashboard → User Management
→ Find a user → Change role from "user" to "organizer"
→ User logs out and back in → Now has organizer access
```

## Database Role Assignment

The role assignment happens automatically during signup:
- User selects role during signup (user, organizer, or admin)
- Role is stored in user metadata as `preferred_role`
- Database trigger reads `preferred_role` and assigns it to the profile
- Admins can change any user's role through the admin dashboard

## Security Features

1. **RLS Policies**: Database-level security ensures users can only access their own data
2. **Route Guards**: Frontend prevents unauthorized access to protected routes
3. **Role Validation**: Backend validates user roles before allowing operations
4. **Role-Based Redirection**: Users are automatically sent to appropriate dashboards
5. **Menu Filtering**: Navigation menu only shows authorized items for each role

## Troubleshooting

### Issue: Not redirected after login
- **Solution**: Wait 1-2 seconds for profile to load, then redirect happens automatically

### Issue: Can't see admin/organizer options
- **Solution**: Check you selected the correct role during signup

### Issue: Wrong dashboard after login
- **Solution**: Sign out, check your role in admin panel, or create new account with correct role

### Issue: Menu items not showing
- **Solution**: Refresh page to reload profile data
