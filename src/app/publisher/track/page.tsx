'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  Card,
  Table,
  Text,
  Stack,
  Group,
  Alert,
  Badge,
  ScrollArea,
  Skeleton,
  Button,
  Tooltip,
} from '@mantine/core';
import {
  IconClick,
  IconCoin,
  IconAlertCircle,
  IconExternalLink,
  IconGift, // Added for Offer Name header
} from '@tabler/icons-react';
import { useMediaQuery } from '@mantine/hooks';

type OfferStats = {
  id: string;
  name: string;
  offer_url: string;
  total_clicks: number;
  total_conversions: number;
  last_click_id?: string;
};

export default function PublisherTrackPage() {
  const { data: session } = useSession();
  const [offers, setOffers] = useState<OfferStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm] = useState(''); // searchTerm is currently unused in filtering, but kept for potential future use

  const isMobile = useMediaQuery('(max-width: 768px)');
  const isVerySmall = useMediaQuery('(max-width: 480px)'); // Extra breakpoint for very small screens

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const pub_id = session?.user?.email;
        if (!pub_id) {
          // If no publisher ID, no offers to fetch, but don't set an error unless it's a login issue.
          setOffers([]);
          setLoading(false);
          return;
        }
        const res = await fetch(`/api/track/display?pub_id=${encodeURIComponent(pub_id)}`);
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const json = await res.json();
        if (json && Array.isArray(json.offers)) {
          setOffers(json.offers);
        } else {
          setOffers([]);
          console.warn("API response for /api/track/display did not contain an 'offers' array:", json);
        }
      } catch (e: unknown) {
        console.error('Failed to fetch offer stats:', e);
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError('Failed to load tracking data. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [session?.user?.email]);

  const filteredOffers = offers.filter((offer) =>
    offer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offer.offer_url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full">
      <Card withBorder>
        {loading ? (
          <p>Loading</p>
        ) : error ? (
          <Alert
            color="red"
            title="Error loading data"
            icon={<IconAlertCircle size={16} />}
            mt="md"
          >
            {error}
          </Alert>
        ) : filteredOffers.length === 0 ? (
          <Text ta="center" py="xl">
            No tracking data available or found for your search.
          </Text>
        ) : (
          <ScrollArea>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Offer</Table.Th>
                  <Table.Th>Clicks</Table.Th>
                  <Table.Th>Conversions</Table.Th>
                  <Table.Th>Track Link</Table.Th>
                </Table.Tr>
              </Table.Thead>
  
              <Table.Tbody>
                {filteredOffers.map((offer) => (
                  <Table.Tr key={offer.id}>
                    <Table.Td>
                      <Stack gap={2}>
                        <Text fw={500}>{offer.name}</Text>
                        <Text size="xs">ID: {offer.id}</Text>
                      </Stack>
                    </Table.Td>
  
                    <Table.Td>{offer.total_clicks.toLocaleString()}</Table.Td>
  
                    <Table.Td>{offer.total_conversions.toLocaleString()}</Table.Td>
  
                    <Table.Td>
                      <Button
                        component="a"
                        href={`/api/track/click?pub_id=${session?.user?.email}&offer_id=${offer.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Track Link
                      </Button>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
      </Card>
    </div>
  );
  
}