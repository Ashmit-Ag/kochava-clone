"use client";
import { useEffect, useState } from 'react';
import { Card, Text, Table, Badge, Group, Skeleton } from '@mantine/core';
import { useSession } from 'next-auth/react';
import { showNotification } from '@/app/utils/notificationManager';
import { IconGift, IconCoin, IconMapPin, IconInfoCircle, IconCircleX, IconExternalLink } from '@tabler/icons-react';

interface Offer {
  id: number;
  name: string;
  payout: string;
  geo: string;
  description: string;
  offer_url: string;
  status: string;
  conversion_id: number;
}

export default function ApprovalPendingPage() {
  const { data: session } = useSession();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOffers = async () => {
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
          setError('You must be logged in as a publisher to view pending offers.');
          showNotification({
            title: '⚠️ Error',
            message: 'You must be logged in as a publisher to view pending offers.',
            withClose: false
          });
          setLoading(false);
          return;
        }
        const res = await fetch(`/api/offers/approval-pending?publisher_id=${publisher_id}`);
        if (!res.ok) throw new Error('Failed to fetch pending offers');
        const data = await res.json();
        setOffers(data);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to fetch pending offers';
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
    <p>Loading...</p>
  );
  if (error) return null;

  return (
    <Card withBorder>
      {offers.length === 0 ? (
        <Text>No pending offers found.</Text>
      ) : (
        <Table withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Payout</Table.Th>
              <Table.Th>Geo</Table.Th>
              <Table.Th>Description</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Link</Table.Th>
            </Table.Tr>
          </Table.Thead>
  
          <Table.Tbody>
            {offers.map((offer, index) => (
              <Table.Tr key={offer.conversion_id ?? `${offer.id}-${index}`}>
                <Table.Td>
                  <Text fw={500}>{offer.name}</Text>
                </Table.Td>
  
                <Table.Td>
                  <Text>{offer.payout}</Text>
                </Table.Td>
  
                <Table.Td>
                  <Text>{offer.geo}</Text>
                </Table.Td>
  
                <Table.Td>
                  <Text size="sm" lineClamp={2}>
                    {offer.description}
                  </Text>
                </Table.Td>
  
                <Table.Td>
                  <Text>{offer.status}</Text>
                </Table.Td>
  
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
                    <Text c="dimmed">N/A</Text>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Card>
  );
  
}
