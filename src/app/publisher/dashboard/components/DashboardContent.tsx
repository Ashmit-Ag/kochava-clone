"use client"
import React, { useEffect, useState } from 'react';
import { Card, SimpleGrid, Grid, Box, Title, Text, Group, Stack, Badge, Flex, SemiCircleProgress, Button, Loader, Avatar } from '@mantine/core';
import { IconLayoutDashboard, IconCircleCheck, IconCurrencyDollar, IconArrowRight, IconInfoCircle, IconChevronDown, IconHelpCircle, IconDotsVertical, IconPercentage } from '@tabler/icons-react';
import { BarChart, PieChart, LineChart, AreaChart } from '@mantine/charts';
import { Skeleton } from '@mantine/core';
import { showNotification } from '@/app/utils/notificationManager';
import { useSession } from 'next-auth/react';
import NeoCard from '@/components/ui/flip-card';
import { cn } from '@/lib/utils';

interface DashboardContentProps {
  dateRange: [Date | null, Date | null];
}

type WeeklyClick = { day: string; clicks: number };
type TrafficSource = { name: string; value: number; color?: string };
type ClicksOverTime = { period: string; clicks: number };
type ConversionTrend = { period?: string; week?: string; conversions: number };
type CommissionOverTime = { period: string; commission: number };
type ConversionByOffer = { name: string; value: number; color?: string };
type OverviewClicks = { period: string; clicks: number };

const tooltipStyles = {
  background: 'linear-gradient(135deg, #0B0F16 0%, #141C2A 100%)',
  boxShadow: '0 12px 32px rgba(0,0,0,0.6), inset 0 1px rgba(255,255,255,0.04)',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.08)',
  color: '#E6EAF0',
  padding: '12px',
  fontSize: '14px',
  backdropFilter: 'blur(8px)',
};

// Helper function to format numbers for tooltips
const formatNumber = (value: number, isCurrency: boolean = false) => {
  return isCurrency
    ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : value.toLocaleString();
};

// Helper function to calculate percentage of target
const getPercentageOfTarget = (value: number, target: number) => {
  return target > 0 ? ((value / target) * 100).toFixed(1) : '0.0';
};

// Helper function to format dates for chart display (YYYY-MM-DD -> MMM D)
const formatChartDate = (dateStr: string): string => {
  try {
    const date = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}`;
  } catch {
    return dateStr;
  }
};

const CLICK_MONTHLY_TARGET = 50;
const SALES_MONTHLY_TARGET = 10;
const COMMISSION_MONTHLY_TARGET = 500;
const primary = '#3B82F6';
const chartColors = [
  '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#06B6D4', '#EC4899',
];
// Define dummy data structures
const emptyConversionTrend = [{ period: 'Week 1', conversions: 0 }];
const emptyClicksOverTime = [{ period: 'Week 1', clicks: 0 }];
const emptyCommissions = [{ period: 'Week 1', commission: 0 }];
const emptyPie = [{ name: 'No Data', value: 1, color: 'rgba(255,255,255,0.1)' }];
const emptyBarData = [{ day: 'Mon', clicks: 0 }];
const emptyPieData = [{ name: 'No Data', value: 1, color: 'rgba(255,255,255,0.1)' }];

export default function DashboardContent({ dateRange }: DashboardContentProps) {
  const { data: session } = useSession();
  const [dashboardData, setDashboardData] = useState<{
    totalClicks: number;
    totalConversions: number;
    totalEarning: number;
    clicksThisMonth: number;
    clicksPreviousMonth: number;
    salesThisMonth: number;
    salesPreviousMonth: number;
    commissionThisMonth: number;
    commissionPreviousMonth: number;
    weeklyClicks: WeeklyClick[];
    trafficSources: TrafficSource[];
    clicksOverTime: ClicksOverTime[];
    conversionTrend: ConversionTrend[];
    commissionsOverTime: CommissionOverTime[];
    conversionsByOffer: ConversionByOffer[];
    overviewClicks?: {
      last24h: OverviewClicks[];
      last7d: OverviewClicks[];
      last30d: OverviewClicks[];
    };
  }>({
    totalClicks: 0,
    totalConversions: 0,
    totalEarning: 0,
    clicksThisMonth: 0,
    clicksPreviousMonth: 0,
    salesThisMonth: 0,
    salesPreviousMonth: 0,
    commissionThisMonth: 0,
    commissionPreviousMonth: 0,
    weeklyClicks: [],
    trafficSources: [],
    clicksOverTime: [],
    conversionTrend: [],
    commissionsOverTime: [],
    conversionsByOffer: [],
    overviewClicks: undefined,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const formatApiDate = (date: Date | null | unknown): string | null => {
    if (!date) return null;
    let dateObj = date as Date;
    // Handle case where date comes as string (props serialization, etc.)
    if (!(dateObj instanceof Date)) {
      dateObj = new Date(date as string);
    }
    // Check for invalid date
    if (isNaN(dateObj.getTime())) return null;

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getColorForSegment = (name: string, index: number, palette: string[]) => {
    switch (name) {
      case 'Organic': return '#4CAF50';
      case 'Social': return '#2196F3';
      case 'Paid': return '#FF9800';
      case 'Direct': return '#9C27B0';
      case 'Referral': return '#F44336';
      default: return palette[index % palette.length];
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Don't fetch if only one date is selected
      if (!dateRange[0] || !dateRange[1]) return;

      setLoading(true);
      setError(null);
      try {
        let publisher_id = session?.user?.id;
        if (!publisher_id && session?.user?.email) {
          const res = await fetch(`/api/publisher/id?email=${encodeURIComponent(session.user.email)}`);
          if (res.ok) {
            const data = await res.json();
            publisher_id = data.id;
          }
        }
        if (!publisher_id) {
          setError('You must be logged in as a publisher to view dashboard data.');
          setLoading(false);
          return;
        }

        const startDate = dateRange[0] ? formatApiDate(dateRange[0]) : null;
        const endDate = dateRange[1] ? formatApiDate(dateRange[1]) : null;
        const params = new URLSearchParams();
        params.append('publisher_id', publisher_id);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        const url = `/api/dashboard?${params.toString()}`;
        const res = await fetch(url, { method: 'GET', headers: { 'Content-Type': 'application/json' } });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        const defaultData = {
          totalClicks: 0,
          totalConversions: 0,
          totalEarning: 0,
          clicksThisMonth: 0,
          clicksPreviousMonth: 0,
          salesThisMonth: 0,
          salesPreviousMonth: 0,
          commissionThisMonth: 0,
          commissionPreviousMonth: 0,
          weeklyClicks: [],
          trafficSources: [],
          clicksOverTime: [],
          conversionTrend: [],
          commissionsOverTime: [],
          conversionsByOffer: [],
          overviewClicks: undefined,
          ...data
        };
        // Format clicksOverTime dates for chart display
        if (defaultData.clicksOverTime && defaultData.clicksOverTime.length > 0) {
          defaultData.clicksOverTime = defaultData.clicksOverTime.map((item: ClicksOverTime) => ({
            ...item,
            period: formatChartDate(item.period)
          }));
        }
        // Format overview last7d/last30d (leave last24h as HH:00)
        if (defaultData.overviewClicks?.last7d?.length) {
          defaultData.overviewClicks.last7d = defaultData.overviewClicks.last7d.map((item: OverviewClicks) => ({
            ...item,
            period: formatChartDate(item.period),
          }));
        }
        if (defaultData.overviewClicks?.last30d?.length) {
          defaultData.overviewClicks.last30d = defaultData.overviewClicks.last30d.map((item: OverviewClicks) => ({
            ...item,
            period: formatChartDate(item.period),
          }));
        }
        setDashboardData(defaultData);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load dashboard data. Please try again.';
        setError(msg);
        showNotification({
          title: '⚠️ Error',
          message: msg,
          withClose: false
        });
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [dateRange, session]);

  const clicksPercentageChange = CLICK_MONTHLY_TARGET > 0
    ? ((dashboardData.clicksThisMonth / CLICK_MONTHLY_TARGET) * 100).toFixed(2)
    : '0.00';
  const isClicksPositive = parseFloat(clicksPercentageChange) > 0;
  const clicksTrendColor = isClicksPositive ? 'green' : 'red';

  const salesPercentageChange = SALES_MONTHLY_TARGET > 0
    ? ((dashboardData.salesThisMonth / SALES_MONTHLY_TARGET) * 100).toFixed(2)
    : '0.00';
  const isSalesPositive = parseFloat(salesPercentageChange) > 0;
  const salesTrendColor = isSalesPositive ? 'green' : 'red';

  // Calculate conversion rate
  const currentConversionRate = dashboardData.clicksThisMonth > 0
    ? ((dashboardData.salesThisMonth / dashboardData.clicksThisMonth) * 100)
    : 0;
  const previousConversionRate = dashboardData.clicksPreviousMonth > 0
    ? ((dashboardData.salesPreviousMonth / dashboardData.clicksPreviousMonth) * 100)
    : 0;
  const conversionRateChange = previousConversionRate > 0
    ? (((currentConversionRate - previousConversionRate) / previousConversionRate) * 100)
    : (currentConversionRate > 0 ? 100 : 0);
  const isConversionRatePositive = conversionRateChange >= 0;

  const commissionPercentageChange = COMMISSION_MONTHLY_TARGET > 0
    ? ((dashboardData.commissionThisMonth / COMMISSION_MONTHLY_TARGET) * 100).toFixed(2)
    : '0.00';
  const isCommissionPositive = parseFloat(commissionPercentageChange) > 0;
  const commissionTrendColor = isCommissionPositive ? 'green' : 'red';

  // Use clicksOverTime data which is already filtered by the selected date range
  const activeOverviewSeries = (dashboardData.clicksOverTime ?? []).map(item => ({
    period: item.period,
    clicks: item.clicks
  }));

  // Calculate percentage change for the selected date range (first vs last period)
  const overviewPercentageChange = (() => {
    if (activeOverviewSeries.length < 2) return '0.00';
    const firstValue = activeOverviewSeries[0]?.clicks ?? 0;
    const lastValue = activeOverviewSeries[activeOverviewSeries.length - 1]?.clicks ?? 0;
    if (firstValue === 0) return lastValue > 0 ? '100.00' : '0.00';
    const change = ((lastValue - firstValue) / firstValue) * 100;
    return change.toFixed(2);
  })();
  const isOverviewPositive = parseFloat(overviewPercentageChange) >= 0;

  return (
    <Box p="sm">
      {loading ? (
        <>
          {/* Top Metrics Skeleton */}
          Loading
        </>
      ) : error ? null : (
        <>
          {/* Key Metrics */}
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md" mb="lg">
            <Card withBorder>
              <Text size="xs">Clicks This Month</Text>
              <Text fw={700} size="xl">
                {formatNumber(dashboardData.clicksThisMonth)}
              </Text>
            </Card>
  
            <Card withBorder>
              <Text size="xs">Conversions This Month</Text>
              <Text fw={700} size="xl">
                {formatNumber(dashboardData.salesThisMonth)}
              </Text>
            </Card>
  
            <Card withBorder>
              <Text size="xs">Conversion Rate</Text>
              <Text fw={700} size="xl">
                {currentConversionRate.toFixed(2)}%
              </Text>
            </Card>
          </SimpleGrid>
  
          <Grid gutter="md" mb="md">
            {/* Left Column */}
            <Grid.Col span={{ base: 12, lg: 4 }}>
              <Card withBorder mb="md">
                <Text fw={600} mb="xs">Overview</Text>
                <AreaChart
                  h={180}
                  data={activeOverviewSeries}
                  dataKey="period"
                  series={[{ name: 'clicks', color: 'blue' }]}
                  withDots={false}
                />
              </Card>
  
              <Card withBorder>
                <Text fw={600} mb="xs">Selected Period Clicks</Text>
                <BarChart
                  h={180}
                  data={dashboardData.clicksOverTime}
                  dataKey="period"
                  series={[{ name: 'clicks', color: 'blue' }]}
                />
              </Card>
            </Grid.Col>
  
            {/* Right Column */}
            <Grid.Col span={{ base: 12, lg: 8 }}>
              <Card withBorder mb="md">
                <Text fw={600} mb="xs">Total Balance</Text>
                <Text size="xl" fw={700}>
                  ₹{dashboardData.totalEarning.toLocaleString()}
                </Text>
  
                <AreaChart
                  h={200}
                  data={dashboardData.commissionsOverTime}
                  dataKey="period"
                  series={[{ name: 'commission', color: 'blue' }]}
                  withDots={false}
                />
              </Card>
  
              <Card withBorder>
                <Text fw={600} mb="xs">Clicks Over Time</Text>
                <AreaChart
                  h={220}
                  data={dashboardData.clicksOverTime}
                  dataKey="period"
                  series={[{ name: 'clicks', color: 'blue' }]}
                  withDots={false}
                />
              </Card>
            </Grid.Col>
          </Grid>
  
          {/* Bottom Charts */}
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            <Card withBorder>
              <Text fw={600} mb="xs">Conversion Trend</Text>
              <AreaChart
                h={220}
                data={dashboardData.conversionTrend}
                dataKey="period"
                series={[{ name: 'conversions', color: 'blue' }]}
                withDots={false}
              />
            </Card>
  
            <Card withBorder>
              <Text fw={600} mb="xs">Conversions By Offer</Text>
              {/* <PieChart
                h={220}
                data={dashboardData.conversionsByOffer}
                withTooltip
              /> */}
            </Card>
  
            <Grid>
              <Card withBorder>
                <Text fw={600} mb="xs">Earnings</Text>
                <AreaChart
                  h={240}
                  data={dashboardData.commissionsOverTime}
                  dataKey="period"
                  series={[{ name: 'commission', color: 'blue' }]}
                  withDots={false}
                />
              </Card>
            </Grid>
          </SimpleGrid>
        </>
      )}
    </Box>
  );
  
}