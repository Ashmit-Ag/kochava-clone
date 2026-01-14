'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useSession } from 'next-auth/react'; // Import useSession
import {
  Text, Table, Group, TextInput, Pagination,
  Flex, Modal, Button, ScrollArea, Stack, Divider, Tooltip, CopyButton
} from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import {
  IconSearch, IconInfoCircle, IconExternalLink, IconGift,
  IconWorldWww, IconFingerprint, IconCopy
} from '@tabler/icons-react';
import { showNotification } from '@/app/utils/notificationManager';

// --- Interfaces matching updated API ---
interface ClickSummary {
  clickId: string;
  ipAddress: string;
  userAgent: string;
  publisherId: string | null; // Keep publisherId for internal logic, even if backend filters
  publisherName: string | null; // Keep publisherName for internal logic/display
  converted: boolean;
}

interface OfferWithClicks {
  offerId: string;
  offerName: string;
  offerUrl: string;
  linkId: string;
  linkName: string;
  publisherId: string; // The publisher this offer *belongs* to (might be different from current user if API changes)
  publisherName: string; // The publisher this offer *belongs* to
  clicks: ClickSummary[];
  totalClicks: number; // Keep totalClicks property here
  totalConversions: number; // ADDED: New property for total conversions from the API
}

interface OffersClicksApiResponse {
  offers: OfferWithClicks[];
  totalCount: number;
}
// --- End Interfaces ---

const PublisherPostback: React.FC = () => {
  const { data: session, status } = useSession(); // Get session data and status
  const [offersData, setOffersData] = useState<OfferWithClicks[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  const [activePage, setActivePage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;
  const [id, setId] = useState<string | null>(null); // Keep ID for internal logic, even if backend filters

  const [detailModalOpened, { open: openDetailModal, close: closeDetailModal }] = useDisclosure(false);
  const [selectedOffer, setSelectedOffer] = useState<OfferWithClicks | null>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const totalPages = useMemo(() => Math.ceil(totalItems / itemsPerPage), [totalItems, itemsPerPage]);

  const debounce = useCallback<(<Args extends unknown[]>(fn: (...args: Args) => void, delay: number) => (...args: Args) => void)>((fn, delay) => {
    let timeoutId: NodeJS.Timeout;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  }, []);

  const fetchOffersWithClicks = useCallback(async () => {
    // Only fetch if session is loaded and authenticated
    if (status === 'loading') {
      setLoading(true); // Keep loading state until session is resolved
      return;
    }

    setLoading(true);
    setError(null); // Clear previous errors
    let currentPublisherId = session?.user?.id; // Try to get ID from session directly

    // If ID is not in session but email is, try to fetch it
    if (!currentPublisherId && session?.user?.email) {
      try {
        const res = await fetch(`/api/publisher/id?email=${encodeURIComponent(session.user.email)}`);
        if (res.ok) {
          const data = await res.json();
          currentPublisherId = data.id; // Assign fetched ID
        } else {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to retrieve publisher ID from email.');
        }
      } catch (err: unknown) {
        let errorMessage = 'Failed to load publisher ID. Please try again.';
        if (err instanceof Error) errorMessage = err.message;
        setError(errorMessage);
        showNotification({
          title: 'Error',
          message: errorMessage,
          color: 'red',
          withClose: false,
        });
        setLoading(false);
        console.error('Error fetching publisher ID:', err);
        return; // Stop execution if publisher ID cannot be determined
      }
    }

    // If publisher ID is still not available after trying to fetch by email
    if (!currentPublisherId) {
      setError('Unauthorized access. Publisher ID not found. Please ensure you are logged in as a publisher.');
      setLoading(false);
      showNotification({
        title: 'Authentication Required',
        message: 'Publisher ID not found. Please log in as a publisher.',
        color: 'red',
        withClose: false,
      });
      return; // Stop execution
    }
    setId(currentPublisherId); // Set ID for internal logic


    try {
      const params = new URLSearchParams();
      params.append('publisher_id', currentPublisherId);
      params.append('limit', String(itemsPerPage));
      params.append('offset', String((activePage - 1) * itemsPerPage));
      if (debouncedSearchQuery) {
        params.append('search', debouncedSearchQuery);
      }

      // Adjust API endpoint for publishers
      const response = await fetch(`/api/publishers/postback?${params.toString()}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch your offer click data.');
      }

      const result: OffersClicksApiResponse = await response.json();
      setOffersData(result.offers);
      setTotalItems(result.totalCount);
    } catch (err: unknown) {
      let errorMessage = 'An unknown error occurred while fetching your offer clicks.';
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      showNotification({
        title: 'Error',
        message: errorMessage,
        color: 'red',
        withClose: false,
      });
      console.error('Error fetching publisher offer clicks:', err);
    } finally {
      setLoading(false);
    }
  }, [itemsPerPage, activePage, debouncedSearchQuery, session, status]); // Add session and status to dependencies

  const debouncedSetSearchQuery = useMemo(
    () => debounce((value: string) => {
      setDebouncedSearchQuery(value);
      setActivePage(1);
    }, 1000),
    [debounce]
  );

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.currentTarget.value);
    debouncedSetSearchQuery(event.currentTarget.value);
  };

  useEffect(() => {
    // Only fetch when session status is not 'loading'
    if (status !== 'loading') {
      fetchOffersWithClicks();
    }
  }, [fetchOffersWithClicks, status]); // Trigger fetch when session status changes

  useEffect(() => {
    if (activePage > totalPages && totalPages > 0) {
      setActivePage(totalPages);
    } else if (totalPages === 0 && activePage !== 1) {
      setActivePage(1);
    }
  }, [totalPages, activePage]);

  const handleViewDetails = (offer: OfferWithClicks) => {
    setSelectedOffer(offer);
    openDetailModal();
  };

  const groupedClicksByPublisher = useMemo(() => {
    if (!selectedOffer) return new Map<string, ClickSummary[]>();

    const grouped = new Map<string, ClickSummary[]>();
    const currentPublisherId = session?.user?.id; // Get the ID of the currently logged-in publisher

    const ownClicks: ClickSummary[] = [];

    // Filter clicks to only include those belonging to the current publisher
    selectedOffer.clicks.forEach(click => {
      // In the current backend logic for publishers, the `clicks` array
      // already contains only clicks for the relevant publisher.
      // So, no explicit filtering by click.publisherId is strictly needed here
      // if the backend is always providing only the current publisher's clicks.
      // However, keeping this check makes the client-side logic robust.
      if (click.publisherId === currentPublisherId) {
        ownClicks.push(click);
      }
    });

    ownClicks.sort((a, b) => a.clickId.localeCompare(b.clickId)); // Sort by clickId for consistency

    if (ownClicks.length > 0) {
      // Group them under a specific key, like 'your_clicks' or the actual publisher ID
      grouped.set(currentPublisherId || 'your_clicks', ownClicks);
    }

    return grouped;
  }, [selectedOffer, session?.user?.id]); // Depend on selectedOffer and session.user.id

  // Render loading skeleton if session is still loading or data is being fetched
  if (status === 'loading' || loading) {
    {/* Loading Skeleton */ }
    return (
      <p>Loading</p>
    );
  }

  return (
    <div className="w-full">
      <div className="border rounded-md p-4">
        <Flex justify="space-between" align="center" mb="md" wrap="wrap" gap="sm">
          <TextInput
            placeholder="Search by Offer Name"
            value={searchQuery}
            onChange={handleSearchChange}
            leftSection={<IconSearch size={16} />}
            style={{ flexGrow: 1, minWidth: 200 }}
          />
        </Flex>
  
        {offersData.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl">
            No offers found for you matching your criteria.
          </Text>
        ) : isMobile ? (
          <Stack gap="sm">
            {offersData.map((offer) => (
              <div
                key={offer.offerId + offer.linkId}
                className="border rounded-md p-4"
              >
                <Stack gap="xs">
                  <Text fw={500}>Offer: {offer.offerName}</Text>
                  <Text size="sm">Link Name: {offer.linkName}</Text>
                  <Text size="sm">Total Clicks: {offer.totalClicks}</Text>
                  <Text size="sm">
                    Total Conversions: {offer.totalConversions}
                  </Text>
  
                  <Group gap="sm" wrap="wrap">
                    <CopyButton
                      value={`${window.location.origin}/api/track/click?offer_id=${offer.offerId}&pub_id=${session?.user?.id}&link_id=${offer.linkId}`}
                      timeout={2000}
                    >
                      {({ copied, copy }) => (
                        <Button size="xs" onClick={copy}>
                          {copied ? 'Copied' : 'Copy Link'}
                        </Button>
                      )}
                    </CopyButton>
  
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => handleViewDetails(offer)}
                    >
                      View Details ({offer.clicks.length})
                    </Button>
                  </Group>
                </Stack>
              </div>
            ))}
          </Stack>
        ) : (
          <ScrollArea>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Link Name</Table.Th>
                  <Table.Th>Offer Name</Table.Th>
                  <Table.Th>Tracking Link</Table.Th>
                  <Table.Th>Total Clicks</Table.Th>
                  <Table.Th>Total Conversions</Table.Th>
                  <Table.Th>Details</Table.Th>
                </Table.Tr>
              </Table.Thead>
  
              <Table.Tbody>
                {offersData.map((offer) => (
                  <Table.Tr key={offer.offerId + offer.linkId}>
                    <Table.Td>{offer.linkName}</Table.Td>
                    <Table.Td>{offer.offerName}</Table.Td>
                    <Table.Td>
                      <CopyButton
                        value={`${window.location.origin}/api/track/click?offer_id=${offer.offerId}&pub_id=${id}&link_id=${offer.linkId}`}
                        timeout={2000}
                      >
                        {({ copied, copy }) => (
                          <Button size="xs" onClick={copy}>
                            {copied ? 'Copied' : 'Copy'}
                          </Button>
                        )}
                      </CopyButton>
                    </Table.Td>
                    <Table.Td>{offer.totalClicks}</Table.Td>
                    <Table.Td>{offer.totalConversions}</Table.Td>
                    <Table.Td>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => handleViewDetails(offer)}
                      >
                        View Details
                      </Button>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
  
        {totalPages > 1 && (
          <Flex justify="flex-end" mt="md">
            <Pagination
              total={totalPages}
              value={activePage}
              onChange={setActivePage}
            />
          </Flex>
        )}
      </div>
  
      {/* Details Modal */}
      <Modal
        opened={detailModalOpened}
        onClose={closeDetailModal}
        title={`Clicks for Offer: ${selectedOffer?.offerName || ''} (Link: ${
          selectedOffer?.linkName || ''
        })`}
        size="xl"
        centered
        scrollAreaComponent={ScrollArea.Autosize}
      >
        {selectedOffer && (
          <Stack gap="md">
            {groupedClicksByPublisher.size === 0 ? (
              <Text c="dimmed" ta="center">
                No clicks recorded for this offer yet.
              </Text>
            ) : (
              Array.from(groupedClicksByPublisher.entries()).map(
                ([publisherKey, clicks]) => (
                  <div key={publisherKey}>
                    <Text fw={700} mb="xs">
                      Your Clicks ({clicks.length})
                    </Text>
  
                    <Table withTableBorder withColumnBorders>
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th>Click ID</Table.Th>
                          <Table.Th>Converted</Table.Th>
                          <Table.Th>IP Address</Table.Th>
                          <Table.Th>User Agent</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
  
                      <Table.Tbody>
                        {clicks.map((click, index) => (
                          <Table.Tr key={click.clickId || index}>
                            <Table.Td>{click.clickId || 'N/A'}</Table.Td>
                            <Table.Td ta="center">
                              {click.converted ? '✔' : '✖'}
                            </Table.Td>
                            <Table.Td>{click.ipAddress || 'N/A'}</Table.Td>
                            <Table.Td>
                              <ScrollArea h={50}>
                                <code style={{ wordBreak: 'break-all' }}>
                                  {click.userAgent || 'N/A'}
                                </code>
                              </ScrollArea>
                            </Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
  
                    <Divider my="md" />
                  </div>
                )
              )
            )}
          </Stack>
        )}
      </Modal>
    </div>
  );
  
};

export default PublisherPostback;