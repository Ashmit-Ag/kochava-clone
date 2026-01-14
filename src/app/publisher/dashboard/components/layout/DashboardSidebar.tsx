'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut } from 'next-auth/react';
import {
  Home,
  Tag,
  Webhook,
  Ticket,
  GraduationCap,
  Database,
  Compass,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface DashboardSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'top-offers', label: 'My Offers', icon: Tag },
  { id: 'postback', label: 'Postback', icon: Webhook },
];

export default function DashboardSidebar({
  activeTab,
  onTabChange,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onMobileClose,
}: DashboardSidebarProps) {
  // Handle tab change and close mobile menu
  const handleTabChange = (tabId: string) => {
    onTabChange(tabId);
    if (onMobileClose) onMobileClose();
  };

  return (
    <TooltipProvider delayDuration={0}>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={onMobileClose}
        />
      )}
  
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen border-r',
          'bg-white text-black',
          'flex flex-col',
          collapsed ? 'w-[70px]' : 'w-[260px]',
          'max-md:-translate-x-full max-md:w-[280px]',
          mobileOpen && 'max-md:translate-x-0'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={onToggleCollapse}
          >
            {!collapsed && (
              <span className="text-base font-semibold">App</span>
            )}
          </div>
  
          {/* Mobile Close */}
          <button
            onClick={onMobileClose}
            className="md:hidden p-2"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
  
        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
  
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleTabChange(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2',
                      'rounded-md text-sm',
                      collapsed && 'justify-center',
                      isActive
                        ? 'bg-gray-100 font-medium'
                        : 'hover:bg-gray-50'
                    )}
                  >
                    <Icon size={18} />
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                </TooltipTrigger>
  
                {collapsed && (
                  <TooltipContent side="right">
                    {item.label}
                  </TooltipContent>
                )}
              </Tooltip>
            );
          })}
        </nav>
  
        {/* Footer */}
        <div className="p-2 border-t">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => handleTabChange('support')}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm',
                  collapsed && 'justify-center',
                  activeTab === 'support'
                    ? 'bg-gray-100 font-medium'
                    : 'hover:bg-gray-50'
                )}
              >
                <Ticket size={18} />
                {!collapsed && <span>Contact Support</span>}
              </button>
            </TooltipTrigger>
  
            {collapsed && (
              <TooltipContent side="right">
                Contact Support
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  );
  
}

