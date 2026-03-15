import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import UserDashboard from './pages/UserDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import EventDetailsPage from './pages/EventDetailsPage';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <LandingPage />,
  },
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
  },
  {
    name: 'Signup',
    path: '/signup',
    element: <SignupPage />,
  },
  {
    name: 'Dashboard',
    path: '/dashboard',
    element: <UserDashboard />,
  },
  {
    name: 'Organizer',
    path: '/organizer',
    element: <OrganizerDashboard />,
  },
  {
    name: 'Admin',
    path: '/admin',
    element: <AdminDashboard />,
  },
  {
    name: 'Event Details',
    path: '/events/:id',
    element: <EventDetailsPage />,
  },
];

export default routes;
