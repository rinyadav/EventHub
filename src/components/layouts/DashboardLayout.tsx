import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useTheme } from 'next-themes';
import {
  Calendar,
  LayoutDashboard,
  Ticket,
  Users,
  Menu,
  Moon,
  Sun,
  LogOut,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const { theme, setTheme } = useTheme();

  const navigation = [
    { name: 'Home', href: '/', icon: Home, roles: ['user', 'organizer', 'admin'] },
    { name: 'My Bookings', href: '/dashboard', icon: Ticket, roles: ['user', 'organizer', 'admin'] },
    { name: 'Organizer Dashboard', href: '/organizer', icon: Calendar, roles: ['organizer', 'admin'] },
    { name: 'Admin Dashboard', href: '/admin', icon: LayoutDashboard, roles: ['admin'] },
  ];

  const filteredNav = navigation.filter(item => {
    const userRole = profile?.role;
    if (!userRole) return false;
    return item.roles.includes(userRole as string);
  });

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path;
  };

  const NavLinks = () => (
    <>
      {filteredNav.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.name}
            to={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-accent',
              isActive(item.href)
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground'
            )}
          >
            <Icon className="h-4 w-4" />
            {item.name}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 border-r bg-sidebar">
        <div className="flex h-full flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link to="/" className="flex items-center gap-2 font-semibold">
              <Calendar className="h-6 w-6 text-primary" />
              <span className="gradient-text">EventHub</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4 gap-1">
              <NavLinks />
            </nav>
          </div>
          <div className="mt-auto p-4 border-t">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">
                {profile ? profile.username : 'User'}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>
            <Button variant="outline" className="w-full" onClick={() => void signOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex flex-col flex-1">
        <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <div className="flex h-full flex-col gap-2">
                <div className="flex h-14 items-center border-b px-4">
                  <Link to="/" className="flex items-center gap-2 font-semibold">
                    <Calendar className="h-6 w-6 text-primary" />
                    <span className="gradient-text">EventHub</span>
                  </Link>
                </div>
                <div className="flex-1 overflow-auto py-2">
                  <nav className="grid items-start px-2 text-sm font-medium gap-1">
                    <NavLinks />
                  </nav>
                </div>
                <div className="mt-auto p-4 border-t">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">
                      {profile ? profile.username : 'User'}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    >
                      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => void signOut()}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <div className="flex-1">
            <Link to="/" className="flex items-center gap-2 font-semibold">
              <Calendar className="h-6 w-6 text-primary" />
              <span className="gradient-text">EventHub</span>
            </Link>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
