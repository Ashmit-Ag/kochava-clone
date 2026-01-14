"use client";

import React, { useEffect, useState } from "react";
import {
  SimpleGrid,
  Grid,
  Box,
  Title,
  Text,
} from "@mantine/core";
import { BarChart, PieChart, AreaChart } from "@mantine/charts";
import { showNotification } from "@/app/utils/notificationManager";

interface WeeklyClick {
  day: string;
  clicks: number;
}
type PieChartItem = {
  name: string;
  value: number;
  color: string
};


interface DashboardData {
  totalClicks: number;
  totalConversions: number;
  totalEarnings: number;
  weeklyClicks: WeeklyClick[];
  trafficSources: { name: string; value: number }[];
  conversionTrend: { period: string; conversions: number }[];
  topPerformingOffers: { offerName: string; conversions: number }[];
}

interface Props {
  dateRange: [Date | null, Date | null];
}

export default function AdminDashboardContent({ dateRange }: Props) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const formatDate = (d: Date | null) =>
    d ? d.toISOString().split("T")[0] : null;

  useEffect(() => {
    if (!dateRange[0] || !dateRange[1]) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          startDate: formatDate(dateRange[0])!,
          endDate: formatDate(dateRange[1])!,
        });

        const res = await fetch(`/api/admin/dashboard?${params}`);
        if (!res.ok) throw new Error("Failed to load dashboard");

        setData(await res.json());
      } catch (e) {
        showNotification({
          title: "Error",
          message: "Failed to load dashboard data",
          color: "red",
          withClose: false,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  if (loading) return <Text>Loading...</Text>;
  if (!data) return null;

  return (
    <Box className="text-black">
      {/* Top Metrics */}
      <SimpleGrid cols={3}>
        <Box>
          <Text className="text-black">Total Clicks</Text>
          <Title>{data.totalClicks.toLocaleString()}</Title>
        </Box>
        <Box>
          <Text>Total Conversions</Text>
          <Title>{data.totalConversions.toLocaleString()}</Title>
        </Box>
        <Box>
          <Text>Total Earnings</Text>
          <Title>₹{data.totalEarnings.toLocaleString()}</Title>
        </Box>
      </SimpleGrid>

      {/* Charts */}
      <Grid mt="md">
        <Grid.Col span={4}>
          <Title order={4}>Weekly Clicks</Title>
          <BarChart
            h={250}
            data={data.weeklyClicks}
            dataKey="day"
            series={[{ name: "clicks" }]}
          />
        </Grid.Col>

        <Grid.Col span={8}>
          <Title order={4}>Earnings Trend</Title>
          <AreaChart
            h={250}
            data={data.conversionTrend}
            dataKey="period"
            series={[{ name: "conversions", color: 'blue' }]}
          />
        </Grid.Col>
      </Grid>

      <Grid mt="md">
        <Grid.Col span={6}>
          <Title order={4}>Traffic Sources</Title>
          <PieChart
            h={250}
            data={data.trafficSources as PieChartItem[]}
            color="blue"
          />
        </Grid.Col>

        <Grid.Col span={6}>
          <Title order={4}>Top Offers</Title>
          <PieChart
            h={250}
            data={(data.topPerformingOffers ?? []).map((o) => ({
              name: String(o.offerName),
              value: Number(o.conversions),
              color: 'blue',
            }))}
          />

        </Grid.Col>
      </Grid>
    </Box>
  );
}
