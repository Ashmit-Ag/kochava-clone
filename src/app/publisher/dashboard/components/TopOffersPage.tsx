"use client";
import { useEffect, useState } from 'react';
import { Card, Text, Table, Badge, Group, Skeleton, TextInput, Select, Tooltip, Pagination, Flex, CopyButton, Button } from '@mantine/core';
import { useSession } from 'next-auth/react';
import { showNotification } from '@/app/utils/notificationManager';
import { IconGift, IconCoin, IconClick, IconExternalLink, IconCopy, IconMapPin, IconInfoCircle, IconSearch } from '@tabler/icons-react';
import { useMediaQuery } from '@mantine/hooks';

interface Offer {
  id: number;
  name: string;
  payout_info: string;
  geo: string;
  description: string;
  offer_url: string;
  clicks: number;
  status: string;
  updated_at: string;
  link_id: string; // ✅ added field
}


export default function MyOffersPage() {
  const { data: session } = useSession();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>('');
  const [activePage, setPage] = useState(1);
  const [totalOffersCount, setTotalOffersCount] = useState(0);
  const [publisherId, setPublisherId] = useState<string | null>(null); // <-- NEW
  const itemsPerPage = 15;
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 1000);
    return () => { clearTimeout(handler); };
  }, [search]);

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
          setError('You must be logged in as a publisher to view offers.');
          setLoading(false);
          return;
        }
        setPublisherId(publisher_id); // <-- SET HERE
        // Only declare queryParams once
        const queryParams = new URLSearchParams();
        queryParams.append('publisher_id', publisher_id);
        if (debouncedSearch) queryParams.append('search', debouncedSearch);
        if (statusFilter) queryParams.append('status', statusFilter);
        queryParams.append('page', activePage.toString());
        const res = await fetch(`/api/publishers/offers?${queryParams.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch offers');
        const { offers: fetchedOffers, totalCount } = await res.json();
        setOffers(fetchedOffers);
        setTotalOffersCount(totalCount);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to fetch offers';
        setError(msg);
        showNotification({ title: '⚠️ Error', message: msg, withClose: false });
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, [session, debouncedSearch, statusFilter, activePage]);

  // Calculate totalPages based on totalOffersCount and itemsPerPage
  const totalPages = Math.ceil(totalOffersCount / itemsPerPage);

  if (loading) return (
    <p>Loading</p>
  );
  if (error) return null;

  return (
    <div className="border rounded-md p-4">
      <Group mb="md" wrap="wrap" gap="sm">
        <TextInput
          placeholder="Search offers by name or description"
          value={search}
          onChange={(event) => {
            setSearch(event.currentTarget.value);
            setPage(1);
          }}
          leftSection={<IconSearch size={16} />}
          style={{ flexGrow: 1 }}
        />
  
        <Select
          placeholder="Status"
          data={[
            { value: '', label: 'All' },
            { value: 'active', label: 'Active' },
            { value: 'expired', label: 'Expired' },
          ]}
          value={statusFilter}
          onChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
          clearable
          style={{ width: isMobile ? '100%' : '200px' }}
        />
      </Group>
  
      {offers.length === 0 && !loading ? (
        <Text>No offers found with the current filters.</Text>
      ) : (
        <>
          <Table withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Payout</Table.Th>
                {!isMobile && <Table.Th>Geo</Table.Th>}
                {!isMobile && <Table.Th>Description</Table.Th>}
                {!isMobile && <Table.Th>Clicks</Table.Th>}
                {!isMobile && <Table.Th>Status</Table.Th>}
                <Table.Th>Link</Table.Th>
              </Table.Tr>
            </Table.Thead>
  
            <Table.Tbody>
              {offers.map((offer) => (
                <Table.Tr key={offer.id}>
                  <Table.Td>
                    <Text fw={500}>{offer.name}</Text>
                  </Table.Td>
  
                  <Table.Td>{offer.payout_info}</Table.Td>
  
                  {!isMobile && <Table.Td>{offer.geo}</Table.Td>}
  
                  {!isMobile && (
                    <Table.Td>
                      <Text size="sm" lineClamp={2}>
                        {offer.description}
                      </Text>
                    </Table.Td>
                  )}
  
                  {!isMobile && <Table.Td>{offer.clicks}</Table.Td>}
  
                  {!isMobile && <Table.Td>{offer.status}</Table.Td>}
  
                  <Table.Td>
                    {offer.offer_url && publisherId && offer.link_id ? (
                      <CopyButton
                        value={`${window.location.origin}/api/track/click?offer_id=${offer.id}&pub_id=${publisherId}&link_id=${offer.link_id}`}
                        timeout={2000}
                      >
                        {({ copy }) => (
                          <Button
                            variant="subtle"
                            size="xs"
                            onClick={copy}
                          >
                            Copy
                          </Button>
                        )}
                      </CopyButton>
                    ) : (
                      <Text size="sm" c="dimmed">
                        N/A
                      </Text>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
  
          {totalPages > 1 && (
            <Flex justify="flex-end" mt="md">
              <Pagination
                total={totalPages}
                value={activePage}
                onChange={setPage}
              />
            </Flex>
          )}
        </>
      )}
    </div>
  );
  
}