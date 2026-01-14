"use client";
import { useEffect, useState } from 'react';
import { Card, Text, Table, TextInput, Button, Group, Badge, Skeleton } from '@mantine/core';
import { IconExternalLink, IconGift, IconCoin, IconMapPin, IconInfoCircle } from '@tabler/icons-react'; // Import additional icons
import { showNotification } from '@/app/utils/notificationManager';
import { useMediaQuery } from '@mantine/hooks'; // Import useMediaQuery

interface Offer {
  id: number;
  name: string;
  payout: string;
  geo: string;
  description: string;
  offer_url: string;
}

export default function SearchBrowsePage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Define a media query for mobile screens (e.g., max-width of 768px)
  const isMobile = useMediaQuery('(max-width: 768px)');

  const fetchOffers = async (query = '') => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/offers/display?search=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error('Failed to fetch offers');
      const data = await res.json();
      setOffers(data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to fetch offers';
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

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOffers(search);
  };

  if (error) return null;

  return (
    <Card withBorder>
      <form onSubmit={handleSearch}>
        <Group mb="md" align="end" wrap="wrap">
          <TextInput
            placeholder="Search by name, geo, description..."
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            style={{ flex: 1, minWidth: isMobile ? '100%' : 260 }}
          />
  
          <Button
            type="submit"
            style={{ width: isMobile ? '100%' : 'auto' }}
          >
            Search
          </Button>
        </Group>
      </form>
  
      <Text size="lg" fw={600} mb="md">
        Browse Offers
      </Text>
  
      <div style={{ overflowX: 'auto' }}>
        {loading ? (
          <Table withTableBorder style={{ minWidth: isMobile ? 'auto' : 900 }}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Payout</Table.Th>
                {!isMobile && <Table.Th>Geo</Table.Th>}
                {!isMobile && <Table.Th>Description</Table.Th>}
                <Table.Th>Link</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {Array.from({ length: 5 }).map((_, idx) => (
                <Table.Tr key={idx}>
                  <Table.Td><Skeleton height={20} width={120} /></Table.Td>
                  <Table.Td><Skeleton height={20} width={70} /></Table.Td>
                  {!isMobile && <Table.Td><Skeleton height={20} width={60} /></Table.Td>}
                  {!isMobile && <Table.Td><Skeleton height={20} width={200} /></Table.Td>}
                  <Table.Td><Skeleton height={20} width={80} /></Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        ) : (
          <Table withTableBorder style={{ minWidth: isMobile ? 'auto' : 900 }}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Payout</Table.Th>
                {!isMobile && <Table.Th>Geo</Table.Th>}
                {!isMobile && <Table.Th>Description</Table.Th>}
                <Table.Th>Link</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {offers.length === 0 ? (
                <Table.Tr>
                  <Table.Td colSpan={isMobile ? 3 : 5} style={{ textAlign: 'center' }}>
                    No offers found.
                  </Table.Td>
                </Table.Tr>
              ) : (
                offers.map((offer) => (
                  <Table.Tr key={offer.id}>
                    <Table.Td>
                      <Text fw={500}>{offer.name}</Text>
                    </Table.Td>
  
                    <Table.Td>{offer.payout}</Table.Td>
  
                    {!isMobile && <Table.Td>{offer.geo}</Table.Td>}
  
                    {!isMobile && (
                      <Table.Td>
                        <Text size="sm" lineClamp={2}>
                          {offer.description}
                        </Text>
                      </Table.Td>
                    )}
  
                    <Table.Td>
                      {offer.offer_url && offer.offer_url.startsWith('http') ? (
                        <a
                          href={offer.offer_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Visit
                        </a>
                      ) : (
                        <Text size="sm" c="dimmed">
                          N/A
                        </Text>
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))
              )}
            </Table.Tbody>
          </Table>
        )}
      </div>
    </Card>
  );
  
}