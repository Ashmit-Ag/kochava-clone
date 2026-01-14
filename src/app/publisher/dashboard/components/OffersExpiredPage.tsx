"use client";
import { useEffect, useState } from 'react';
import { Card, Text, Table, Badge, Group, Skeleton } from '@mantine/core';
import { useSession } from 'next-auth/react';
import { showNotification } from '@/app/utils/notificationManager';
import { IconGift, IconCoin, IconMapPin, IconInfoCircle, IconCalendarX } from '@tabler/icons-react';
import { useMediaQuery } from '@mantine/hooks'; // Import useMediaQuery

interface Offer {
  id: number;
  name: string;
  payout: string;
  geo: string;
  description: string;
  offer_url: string;
  expired_at: string;
}

export default function OffersExpiredPage() {
  const { data: session } = useSession();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Define a media query for mobile screens (e.g., max-width of 768px)
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    const fetchOffers = async () => {
      setLoading(true);
      setError(null);
      try {
        let publisher_id = session?.user?.id;
        if (!publisher_id && session?.user?.email) {
          // Try to fetch publisher_id using email
          const res = await fetch(`/api/publisher/id?email=${encodeURIComponent(session.user.email)}`);
          if (res.ok) {
            const data = await res.json();
            publisher_id = data.id;
          }
        }
        if (!publisher_id) {
          setError('You must be logged in as a publisher to view expired offers.');
          setLoading(false);
          return;
        }
        const res = await fetch(`/api/offers/expired?publisher_id=${publisher_id}`);
        if (!res.ok) throw new Error('Failed to fetch expired offers');
        const data = await res.json();
        setOffers(data);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to fetch expired offers';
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
    fetchOffers();
  }, [session]);

  if (loading) return (
    <p>Loading</p>
  );
  if (error) return null;

  return (
    <Card withBorder>
  {offers.length === 0 ? (
    <Text>No expired offers found.</Text>
  ) : (
    <Table withTableBorder>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Name</Table.Th>
          {!isMobile && <Table.Th>Payout</Table.Th>}
          {!isMobile && <Table.Th>Geo</Table.Th>}
          {!isMobile && <Table.Th>Description</Table.Th>}
          <Table.Th>Expired At</Table.Th>
        </Table.Tr>
      </Table.Thead>

      <Table.Tbody>
        {offers.map((offer) => (
          <Table.Tr key={offer.id}>
            <Table.Td>
              <Text fw={500}>{offer.name}</Text>
            </Table.Td>

            {!isMobile && <Table.Td>{offer.payout}</Table.Td>}

            {!isMobile && <Table.Td>{offer.geo}</Table.Td>}

            {!isMobile && (
              <Table.Td>
                <Text size="sm" lineClamp={2}>
                  {offer.description}
                </Text>
              </Table.Td>
            )}

            <Table.Td>
              {new Date(offer.expired_at).toLocaleString()}
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  )}
</Card>

  );
}