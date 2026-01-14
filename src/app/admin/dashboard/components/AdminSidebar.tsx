'use client';

import React, { useState } from 'react';
import { Collapse, NavLink, Stack, Title, Flex, Button, Box } from '@mantine/core'; // Import Box
import Image from 'next/image';
// import {
//   IconRocket,
//   IconChevronDown,
//   IconChevronRight,
//   IconGift,
//   IconShoppingCartDiscount,
//   IconLayoutDashboard,
//   IconChevronLeft,
//   IconUsers,
//   IconRefreshDot,
//   IconMail,
//   // IconLink,
//   IconKey,
//   IconHeadset, // Imported IconHeadset for Customer Support
// } from '@tabler/icons-react';

// 🎨 Colors - Using theme variables
const primary = 'var(--primary)';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed?: boolean;
  setCollapsed?: React.Dispatch<React.SetStateAction<boolean>>;
  isMobile?: boolean;
  setSidebarOpen?: (open: boolean) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed = false,
  setCollapsed = () => {},
  isMobile = false,
  setSidebarOpen = () => {},
}) => {
  const [offersOpen, setOffersOpen] = useState(false);

  const handleNavLinkClick = (tabKey: string) => {
    setActiveTab(tabKey);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Header - Logo and Name (with collapse toggle for desktop, close for mobile) */}
      <Flex justify="space-between" align="center" mb="lg text-black">
        <Flex align="center" style={{ flex: 1, minWidth: 0, marginBottom: 20, marginTop: 20 }}>
          {!collapsed && (
            <Title
              order={4}
              style={{ color: 'black', whiteSpace: 'nowrap', fontSize: '16px', cursor: 'pointer' }}
              onClick={() => {
                if (!isMobile) setCollapsed((c) => !c);
              }}
            >
              <span className='text-black p-4'>
              Local App
              </span>
            </Title>
          )}
        </Flex>
        {isMobile ? (
          <Button
            variant="subtle"
            size="xs"
            px={5}
            onClick={() => setSidebarOpen(false)}
          >
            {/* <IconChevronLeft size={18} /> */}
          </Button>
        ) : (
          collapsed ? <div style={{ width: 14, margin: 10 }} /> : null
        )}
      </Flex>

      {/* Main Navigation Links */}
      <Stack gap="xs" style={{ flex: 1 }}> {/* flex: 1 pushes content below to the bottom */}
        <NavLink
          label={collapsed ? null : 'Dashboard'}
          // leftSection={<IconLayoutDashboard size={18} />}
          active={activeTab === 'dashboard'}
          onClick={() => handleNavLinkClick('dashboard')}
          styles={{
            root: {
              color: 'black',
              '&:hover': {
                backgroundColor: 'var(--sidebar-accent)',
                color: 'var(--sidebar-accent-foreground)',
              },
              '&[dataActive]': {
                backgroundColor: 'var(--sidebar-primary)',
                color: 'var(--sidebar-primary-foreground)',
              },
            },
          }}
        />

        <NavLink
          label={collapsed ? null : 'Access'}
          // leftSection={<IconKey size={18} />}
          active={activeTab === 'access'}
          onClick={() => handleNavLinkClick('access')}
          styles={{
            root: {
              color: 'black',
              '&:hover': {
                backgroundColor: 'var(--sidebar-accent)',
                color: 'var(--sidebar-accent-foreground)',
              },
              '&[dataActive]': {
                backgroundColor: 'var(--sidebar-primary)',
                color: 'var(--sidebar-primary-foreground)',
              },
            },
          }}
        />

        <NavLink
          label={collapsed ? null : 'Postback'}
          // leftSection={<IconRefreshDot size={18} />}
          active={activeTab === 'postback'}
          onClick={() => handleNavLinkClick('postback')}
          styles={{
            root: {
              color: 'black',
              '&:hover': {
                backgroundColor: 'var(--sidebar-accent)',
                color: 'var(--sidebar-accent-foreground)',
              },
              '&[dataActive]': {
                backgroundColor: 'var(--sidebar-primary)',
                color: 'var(--sidebar-primary-foreground)',
              },
            },
          }}
        />
        {/* <NavLink
          label={collapsed ? null : 'Smartlinks'}
          leftSection={<IconLink size={18} />}
          active={activeTab === 'smartlinks'}
          onClick={() => handleNavLinkClick('smartlinks')}
        /> */}
        
        <NavLink
          label={collapsed ? null : 'Admins'}
          // leftSection={<IconUsers size={18} />}
          active={activeTab === 'approvals'}
          onClick={() => handleNavLinkClick('approvals')}
          styles={{
            root: {
              color: 'black',
              '&:hover': {
                backgroundColor: 'var(--sidebar-accent)',
                color: 'var(--sidebar-accent-foreground)',
              },
              '&[dataActive]': {
                backgroundColor: 'var(--sidebar-primary)',
                color: 'var(--sidebar-primary-foreground)',
              },
            },
          }}
        />

        <NavLink
          label={collapsed ? null : 'Admin Mail'}
          // leftSection={<IconMail size={18} />}
          active={activeTab === 'mail'}
          onClick={() => handleNavLinkClick('mail')}
          styles={{
            root: {
              color: 'black',
              '&:hover': {
                backgroundColor: 'var(--sidebar-accent)',
                color: 'var(--sidebar-accent-foreground)',
              },
              '&[dataActive]': {
                backgroundColor: 'var(--sidebar-primary)',
                color: 'var(--sidebar-primary-foreground)',
              },
            },
          }}
        />

        {/* Offers Section */}
        {collapsed && !isMobile ? (
          <NavLink
            // leftSection={<IconRocket size={18} />}
            label={null}
            onClick={() => setOffersOpen((o) => !o)}
            styles={{
              root: {
                color: 'black',
                '&:hover': {
                  backgroundColor: 'var(--sidebar-accent)',
                  color: 'var(--sidebar-accent-foreground)',
                },
              },
            }}
          />
        ) : (
          <>
            <NavLink
              label="Offers"
              // leftSection={<IconRocket size={18} />}
              // rightSection={offersOpen ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
              onClick={() => setOffersOpen((o) => !o)}
              styles={{
                root: {
                  color: 'black',
                  '&:hover': {
                    backgroundColor: 'var(--sidebar-accent)',
                    color: 'var(--sidebar-accent-foreground)',
                  },
                },
              }}
            />
            <Collapse in={offersOpen}>
              <Stack gap={2} pl={24} className="hide-scrollbar" style={{ overflowY: 'auto' }}>
                {[
                  { key: 'all-offers', label: 'All Offers' },
                  { key: 'add-offers', label: 'Add Offers'},
                  { key: 'all-coupons', label: 'All Coupons'},
                  { key: 'add-coupons', label: 'Add Coupons'},
                ].map(({ key, label}) => (
                  <NavLink
                    key={key}
                    label={label}
                    // leftSection={icon}
                    active={activeTab === key}
                    onClick={() => handleNavLinkClick(key)}
                    styles={{
                      root: {
                        color: 'black',
                        '&:hover': {
                          backgroundColor: 'var(--sidebar-accent)',
                          color: 'var(--sidebar-accent-foreground)',
                        },
                        '&[dataActive]': {
                          backgroundColor: 'var(--sidebar-primary)',
                          color: 'var(--sidebar-primary-foreground)',
                        },
                      },
                    }}
                  />
                ))}
              </Stack>
            </Collapse>
          </>
        )}
      </Stack>

      {/* --- CUSTOMER SUPPORT NAVLINK ADDED AT THE BOTTOM --- */}
      {/* Box with margin-top to create visual separation from the main links */}
      <Box mt="auto" pt="xs" style={{ borderTop: '1px solid var(--sidebar-border)' }}>
        <NavLink
          label={collapsed ? null : 'Customer Support'}
          // leftSection={<IconHeadset size={18} />}
          active={activeTab === 'customer-support'}
          onClick={() => window.open('mailto:support@Test Media.com', '_blank')}
          styles={{
            root: {
              color: 'black',
              '&:hover': {
                backgroundColor: 'var(--sidebar-accent)',
                color: 'var(--sidebar-accent-foreground)',
              },
            },
          }}
        />
      </Box>
      {/* --- END CUSTOMER SUPPORT NAVLINK --- */}
    </>
  );
};

export default AdminSidebar;