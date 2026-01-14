'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Text,
  Table,
  TextInput,
  Pagination,
  Modal,
  Button,
  NumberInput,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { showNotification } from '@/app/utils/notificationManager';

interface ClickSummary {
  clickId: string;
  ipAddress: string;
  userAgent: string;
  publisherId: string | null;
  publisherName: string | null;
  converted: boolean;
}

interface OfferWithClicks {
  offerId: string;
  offerName: string;
  offerUrl: string;
  linkId: string;
  linkName: string;
  publisherId: string;
  publisherName: string;
  clicks: ClickSummary[];
  totalConversions: number;
  commissionPercent?: number;
  commissionCut?: number;
}

interface OffersClicksApiResponse {
  offers: OfferWithClicks[];
  totalCount: number;
}

export default function Postback() {
  const [offers, setOffers] = useState<OfferWithClicks[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const [detailOpen, { open: openDetail, close: closeDetail }] = useDisclosure(false);
  const [publisherOpen, { open: openPublisher, close: closePublisher }] = useDisclosure(false);

  const [selectedOffer, setSelectedOffer] = useState<OfferWithClicks | null>(null);
  const [commissionPercent, setCommissionPercent] = useState(0);
  const [commissionCut, setCommissionCut] = useState(0);

  const totalPages = useMemo(
    () => Math.ceil(total / limit),
    [total]
  );

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 800);
    return () => clearTimeout(t);
  }, [search]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(limit),
        offset: String((page - 1) * limit),
      });
      if (debouncedSearch) params.append('search', debouncedSearch);

      const res = await fetch(`/api/admin/postback?${params}`);
      if (!res.ok) throw new Error();

      const data: OffersClicksApiResponse = await res.json();
      setOffers(data.offers);
      setTotal(data.totalCount);
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to load postback data',
        color: 'red',
        withClose: false,
      });
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const groupedClicks = useMemo(() => {
    if (!selectedOffer) return new Map<string, ClickSummary[]>();
    const map = new Map<string, ClickSummary[]>();
    selectedOffer.clicks.forEach(c => {
      const key = c.publisherId || 'unknown';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    });
    return map;
  }, [selectedOffer]);

  const updatePublisher = async () => {
    if (!selectedOffer) return;
    try {
      const res = await fetch(`/api/admin/offer_publishers/commission`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offer_id: selectedOffer.offerId,
          publisher_id: selectedOffer.publisherId,
          commission_percent: commissionPercent,
          commission_cut: commissionCut,
        }),
      });
      if (!res.ok) throw new Error();

      closePublisher();
      fetchData();
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to update publisher',
        color: 'red',
        withClose: false,
      });
    }
  };

  if (loading) return <Text>Loading...</Text>;

  return (
    <>
      <TextInput
        placeholder="Search by offer name"
        value={search}
        onChange={(e) => {
          setSearch(e.currentTarget.value);
          setPage(1);
        }}
      />

      {offers.length === 0 ? (
        <Text>No data found.</Text>
      ) : (
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Link</Table.Th>
              <Table.Th>Offer</Table.Th>
              <Table.Th>Publisher</Table.Th>
              <Table.Th>Clicks</Table.Th>
              <Table.Th>Conversions</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {offers.map(o => (
              <Table.Tr key={o.offerId + o.linkId}>
                <Table.Td>{o.linkName}</Table.Td>
                <Table.Td>{o.offerName}</Table.Td>
                <Table.Td>
                  <Button size="xs" onClick={() => {
                    setSelectedOffer(o);
                    setCommissionPercent(o.commissionPercent ?? 0);
                    setCommissionCut(o.commissionCut ?? 0);
                    openPublisher();
                  }}>
                    {o.publisherName}
                  </Button>
                </Table.Td>
                <Table.Td>{o.clicks.length}</Table.Td>
                <Table.Td>{o.totalConversions}</Table.Td>
                <Table.Td>
                  <Button size="xs" onClick={() => {
                    setSelectedOffer(o);
                    openDetail();
                  }}>
                    View Clicks
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      {totalPages > 1 && (
        <Pagination total={totalPages} value={page} onChange={setPage} />
      )}

      {/* Click Details */}
      <Modal opened={detailOpen} onClose={closeDetail} title="Click Details">
        {selectedOffer &&
          Array.from(groupedClicks.entries()).map(([key, clicks]) => (
            <div key={key}>
              <Text fw={600}>
                {clicks[0]?.publisherName || 'Unknown'} ({clicks.length})
              </Text>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>ID</Table.Th>
                    <Table.Th>Converted</Table.Th>
                    <Table.Th>IP</Table.Th>
                    <Table.Th>User Agent</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {clicks.map(c => (
                    <Table.Tr key={c.clickId}>
                      <Table.Td>{c.clickId}</Table.Td>
                      <Table.Td>{c.converted ? 'Yes' : 'No'}</Table.Td>
                      <Table.Td>{c.ipAddress}</Table.Td>
                      <Table.Td>{c.userAgent}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </div>
          ))}
      </Modal>

      {/* Publisher Commission */}
      <Modal opened={publisherOpen} onClose={closePublisher} title="Publisher Commission">
        <NumberInput
          label="Commission Percent"
          value={commissionPercent}
          onChange={(v) => setCommissionPercent(Number(v))}
        />
        <NumberInput
          label="Commission Cut"
          value={commissionCut}
          onChange={(v) => setCommissionCut(Number(v))}
        />
        <Button mt="sm" onClick={updatePublisher}>
          Save
        </Button>
      </Modal>
    </>
  );
}
