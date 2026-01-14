"use client";

import React, { useState } from "react";
import { Box, Flex, ScrollArea } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";

import AdminHeader from "./components/AdminHeader";
import AdminSidebar from "./components/AdminSidebar";
import AllOffers from "@/app/admin/dashboard/components/AllOffers";
import AddOfferForm from "./components/AddOfferForm";
import AdminDashboardContent from "./components/AdminDashboardContent";
import AdminAccessManagement from "./components/AdminAccessManagement";
import AdminSmartlinksManagement from "./components/AdminSmartlinksManagement";
import AllCoupons from "./components/AllCoupons";
import AddCouponForm from "./components/AddCouponForm";
import Postback from "./components/Postback";
import ApproveAdmin from "./components/ApproveAdmin";
import AdminMail from "./components/AdminMail";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");

  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>(() => {
    const today = new Date();
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(today.getDate() - 7);
    return [oneWeekAgo, today];
  });

  const renderContent = () => {
    switch (activeTab) {
      case "all-offers":
        return <AllOffers />;
      case "add-offers":
        return <AddOfferForm />;
      case "access":
        return <AdminAccessManagement />;
      case "smartlinks":
        return <AdminSmartlinksManagement />;
      case "all-coupons":
        return <AllCoupons />;
      case "add-coupons":
        return <AddCouponForm />;
      case "postback":
        return <Postback />;
      case "approvals":
        return <ApproveAdmin />;
      case "mail":
        return <AdminMail />;
      default:
        return <AdminDashboardContent dateRange={dateRange} />;
    }
  };

  return (
    <Flex className="admin-layout">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Box
          className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}
        >
          <AdminSidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            collapsed={collapsed}
            setCollapsed={setCollapsed}
          />
        </Box>
      )}

      {/* Main Area */}
      <Box className={`admin-main ${collapsed ? "collapsed" : ""}`}>
        <AdminHeader
          activeTab={activeTab}
          isMobile={isMobile}
          setSidebarOpen={setSidebarOpen}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
        />

        <ScrollArea className="admin-scroll" type="never">
          <Box className="admin-content">
            {renderContent()}
          </Box>
        </ScrollArea>
      </Box>

      {/* Mobile Sidebar */}
      {isMobile && sidebarOpen && (
        <Box className="admin-sidebar mobile">
          <AdminSidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            setSidebarOpen={setSidebarOpen}
            isMobile
          />
        </Box>
      )}
    </Flex>
  );
};

export default AdminDashboard;
