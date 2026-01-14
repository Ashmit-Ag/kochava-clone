'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Bell,
  ChevronDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Settings,
  LogOut,
  Mail,
  User,
  ArrowUp,
  Lock,
  CalendarDays,
  X,
  Menu,
} from 'lucide-react';
import { format, addDays, subDays, startOfToday } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { signOut, useSession } from 'next-auth/react';
import Image from 'next/image';
import { DatePickerInput } from '@mantine/dates';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { showNotification } from '@/app/utils/notificationManager';

interface DashboardTopbarProps {
  activeTab: string;
  dateRange: [Date | null, Date | null];
  onDateRangeChange: (range: [Date | null, Date | null]) => void;
  sidebarCollapsed: boolean;
  onMobileMenuOpen?: () => void;
}

export default function DashboardTopbar({
  activeTab,
  dateRange,
  onDateRangeChange,
  sidebarCollapsed,
  onMobileMenuOpen,
}: DashboardTopbarProps) {
  const { data: session, status } = useSession();
  const [notificationCount] = useState(3); // Mock notification count
  const [searchQuery, setSearchQuery] = useState('');
  
  // Profile & Settings Sheet states
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  // Settings form states
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [registeredAt, setRegisteredAt] = useState<string | null>(null);
  
  // Fetch user registration date when settings opens
  useEffect(() => {
    const fetchRegistrationDate = async () => {
      if (status === 'authenticated' && session?.user?.email && (profileOpen || settingsOpen)) {
        try {
          const response = await fetch(`/api/user-info?email=${session.user.email}`);
          const data = await response.json();

          if (response.ok) {
            if (data.registeredAt) {
              setRegisteredAt(new Date(data.registeredAt).toLocaleDateString());
            } else if (data.createdAt) {
              setRegisteredAt(new Date(data.createdAt).toLocaleDateString());
            } else {
              setRegisteredAt('N/A');
            }
          }
        } catch (error) {
          console.error('Error fetching registration date:', error);
        }
      }
    };

    fetchRegistrationDate();
  }, [status, session?.user?.email, profileOpen, settingsOpen]);
  
  const handlePasswordResetSubmit = async () => {
    if (newPassword !== confirmNewPassword) {
      showNotification({
        title: 'Password Mismatch',
        message: 'New password and confirm password do not match.',
        color: 'red',
        withClose: false
      });
      return;
    }

    if (newPassword.length < 6) {
      showNotification({
        title: 'Password Too Short',
        message: 'Password must be at least 6 characters long.',
        color: 'red',
        withClose: false
      });
      return;
    }

    setIsResettingPassword(true);
    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: session?.user?.email, newPassword }),
      });

      if (response.ok) {
        showNotification({
          title: 'Success!',
          message: 'Your password has been reset successfully. Please log in again.',
          color: 'green',
          withClose: false
        });
        setNewPassword('');
        setConfirmNewPassword('');
        setSettingsOpen(false);
        signOut();
      } else {
        const errorData = await response.json();
        showNotification({
          title: 'Password Reset Failed',
          message: errorData.error || 'Something went wrong. Please try again.',
          color: 'red',
          withClose: false
        });
      }
    } catch (error) {
      console.error('Error resetting password:', error);
      showNotification({
        title: 'Network Error',
        message: 'Could not connect to the server. Please try again.',
        color: 'red',
        withClose: false
      });
    } finally {
      setIsResettingPassword(false);
    }
  };

  const getTabTitle = () => {
    const titles: Record<string, string> = {
      dashboard: 'Dashboard',
      'top-offers': 'My Offers',
      postback: 'Postback',
      coupons: 'Coupons',
      'product-feed': 'Product Feed',
      'search-browse': 'Search/Browse',
    };
    return titles[activeTab] || 'Dashboard';
  };

  const handleDateNavigation = (direction: 'prev' | 'next') => {
    if (!dateRange[0] || !dateRange[1]) return;

    const daysDiff = Math.ceil(
      (dateRange[1].getTime() - dateRange[0].getTime()) / (1000 * 60 * 60 * 24)
    );

    if (direction === 'prev') {
      onDateRangeChange([
        subDays(dateRange[0], daysDiff + 1),
        subDays(dateRange[1], 1),
      ]);
    } else {
      onDateRangeChange([
        addDays(dateRange[0], 1),
        addDays(dateRange[1], daysDiff + 1),
      ]);
    }
  };

  const userInitial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : session?.user?.email
      ? session.user.email.charAt(0).toUpperCase()
      : 'U';

      return (
        <header className="sticky top-0 z-40 w-full border-b bg-white text-black">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            {/* Left */}
            <div className="flex items-center gap-3">
              <button
                onClick={onMobileMenuOpen}
                className="md:hidden p-2"
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>
      
              <span className="text-lg font-semibold">
                {getTabTitle()}
              </span>
            </div>
      
            {/* Right */}
            <div className="flex items-center gap-2">
              {/* Date Picker (desktop) */}
              {activeTab === 'dashboard' && (
                <div className="hidden sm:block">
                  <DatePickerInput
                    type="range"
                    placeholder="Pick date or range"
                    value={dateRange}
                    onChange={(value) =>
                      onDateRangeChange(value as [Date | null, Date | null])
                    }
                    clearable={false}
                    allowSingleDateInRange
                  />
                </div>
              )}
      
              {/* Date Picker (mobile) */}
              {activeTab === 'dashboard' && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="icon" className="sm:hidden">
                      <Calendar size={18} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end">
                    <DatePickerInput
                      type="range"
                      placeholder="Pick date or range"
                      value={dateRange}
                      onChange={(value) =>
                        onDateRangeChange(value as [Date | null, Date | null])
                      }
                      clearable={false}
                      allowSingleDateInRange
                    />
                  </PopoverContent>
                </Popover>
              )}
      
              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {userInitial}
                      </AvatarFallback>
                    </Avatar>
      
                    <div className="hidden sm:flex flex-col items-start">
                      <span className="text-sm font-medium">
                        {session?.user?.name || 'User'}
                      </span>
                      <span className="text-xs text-gray-500">
                        @{session?.user?.email?.split('@')[0] || 'user'}
                      </span>
                    </div>
      
                    <ChevronDown className="h-4 w-4 hidden sm:block" />
                  </Button>
                </DropdownMenuTrigger>
      
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">
                        {session?.user?.name || 'User'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {session?.user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
      
                  <DropdownMenuSeparator />
      
                  <DropdownMenuItem onClick={() => setProfileOpen(true)}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
      
                  <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
      
                  <DropdownMenuSeparator />
      
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
      
          {/* Profile Sheet */}
          <Sheet open={profileOpen} onOpenChange={setProfileOpen}>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Profile</SheetTitle>
                <SheetDescription>
                  View your account information
                </SheetDescription>
              </SheetHeader>
      
              <div className="mt-6 space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="text-xl">
                      {userInitial}
                    </AvatarFallback>
                  </Avatar>
      
                  <div>
                    <h3 className="text-lg font-semibold">
                      {session?.user?.name || 'User'}
                    </h3>
                    <p className="text-sm text-gray-500">Publisher</p>
                  </div>
                </div>
      
                <div className="space-y-3">
                  <div className="border p-3 rounded">
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm">{session?.user?.email}</p>
                  </div>
      
                  <div className="border p-3 rounded">
                    <p className="text-xs text-gray-500">Member Since</p>
                    <p className="text-sm">{registeredAt}</p>
                  </div>
                </div>
      
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setProfileOpen(false);
                    setSettingsOpen(true);
                  }}
                >
                  Go to Settings
                </Button>
              </div>
            </SheetContent>
          </Sheet>
      
          {/* Settings Sheet */}
          <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Settings</SheetTitle>
                <SheetDescription>
                  Manage your account settings
                </SheetDescription>
              </SheetHeader>
      
              <div className="mt-6 space-y-6">
                <div className="space-y-3">
                  <div className="border p-3 rounded">
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm">{session?.user?.email}</p>
                  </div>
      
                  <div className="border p-3 rounded">
                    <p className="text-xs text-gray-500">Registered</p>
                    <p className="text-sm">{registeredAt}</p>
                  </div>
                </div>
      
                <div className="space-y-3 border-t pt-4">
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
      
                  <Label>Confirm Password</Label>
                  <Input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                  />
      
                  {newPassword &&
                    confirmNewPassword &&
                    newPassword !== confirmNewPassword && (
                      <p className="text-xs text-red-600">
                        Passwords do not match
                      </p>
                    )}
      
                  <Button
                    className="w-full"
                    onClick={handlePasswordResetSubmit}
                    disabled={
                      !newPassword ||
                      !confirmNewPassword ||
                      newPassword !== confirmNewPassword ||
                      isResettingPassword
                    }
                  >
                    {isResettingPassword ? 'Resetting...' : 'Reset Password'}
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </header>
      );
      
}

