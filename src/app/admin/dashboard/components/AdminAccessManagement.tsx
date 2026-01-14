'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Text,
  Table,
  TextInput,
  Select,
  Pagination,
  Modal,
  Button,
} from '@mantine/core';
import { showNotification } from '@/app/utils/notificationManager';

/* Debounce hook */
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debouncedValue;
}

interface Publisher {
  id: string;
  name: string;
  email: string;
  company: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface PublisherStats {
  id: string;
  name: string;
  email: string;
  company: string;
  status: 'pending' | 'approved' | 'rejected';
  clicks: number;
  conversions: number;
  earnings: number;
  totalLinks: number;
  offers: Array<{
    offerName: string;
    clicks: number;
    conversions: number;
    commissionPercent: string;
    commissionCut: string;
    totalEarning: number;
  }>;
}

export default function AdminAccessManagement() {
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const [status, setStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [viewOpen, setViewOpen] = useState(false);
  const [stats, setStats] = useState<PublisherStats | null>(null);

  const fetchPublishers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.append('query', debouncedSearch);
      if (status !== 'all') params.append('status', status);
      params.append('page', String(page));
      params.append('limit', '10');

      const res = await fetch(`/api/admin/publishers?${params}`);
      if (!res.ok) throw new Error('Failed to fetch publishers');
      const data = await res.json();

      setPublishers(data.data);
      setTotalPages(data.totalPages);
    } catch (e) {
      showNotification({
        title: 'Error',
        message: 'Failed to load publishers',
        color: 'red',
        withClose: false,
      });
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, page]);

  useEffect(() => {
    fetchPublishers();
  }, [fetchPublishers]);

  const updateStatus = async (id: string, newStatus: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`/api/admin/publishers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      await fetchPublishers();
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to update status',
        color: 'red',
        withClose: false,
      });
    }
  };

  const fetchStats = async (publisher: Publisher) => {
    setViewOpen(true);
    setStats(null);
    const res = await fetch(`/api/admin/publishers?publisherId=${publisher.id}`);
    const data = await res.json();
    setStats(data);
  };

  if (loading) {
    return <Text>Loading...</Text>;
  }

  return (
    <>
      <TextInput
        placeholder="Search by name or email"
        value={search}
        onChange={(e) => {
          setSearch(e.currentTarget.value);
          setPage(1);
        }}
      />

      <Select
        data={[
          { value: 'all', label: 'All' },
          { value: 'pending', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
        ]}
        value={status}
        onChange={(v) => {
          setStatus(v as any);
          setPage(1);
        }}
      />

      {publishers.length === 0 ? (
        <Text>No publishers found.</Text>
      ) : (
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Company</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {publishers.map((p) => (
              <Table.Tr key={p.id}>
                <Table.Td>{p.name}</Table.Td>
                <Table.Td>{p.company}</Table.Td>
                <Table.Td>{p.email}</Table.Td>
                <Table.Td>{p.status}</Table.Td>
                <Table.Td>
                  <Button size="xs" onClick={() => fetchStats(p)}>View</Button>{' '}
                  {p.status === 'pending' && (
                    <>
                      <Button size="xs" onClick={() => updateStatus(p.id, 'approved')}>Approve</Button>{' '}
                      <Button size="xs" onClick={() => updateStatus(p.id, 'rejected')}>Reject</Button>
                    </>
                  )}
                  {p.status === 'approved' && (
                    <Button size="xs" onClick={() => updateStatus(p.id, 'rejected')}>Revoke</Button>
                  )}
                  {p.status === 'rejected' && (
                    <Button size="xs" onClick={() => updateStatus(p.id, 'approved')}>Approve</Button>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      {totalPages > 1 && (
        <Pagination total={totalPages} value={page} onChange={setPage} />
      )}

      <Modal opened={viewOpen} onClose={() => setViewOpen(false)} title="Publisher Stats">
        {!stats ? (
          <Text>Loading...</Text>
        ) : (
          <>
            <Text>Name: {stats.name}</Text>
            <Text>Email: {stats.email}</Text>
            <Text>Company: {stats.company}</Text>
            <Text>Status: {stats.status}</Text>
            <Text>Clicks: {stats.clicks}</Text>
            <Text>Conversions: {stats.conversions}</Text>
            <Text>Earnings: ${stats.earnings.toFixed(2)}</Text>
            <Text>Total Links: {stats.totalLinks}</Text>

            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Offer</Table.Th>
                  <Table.Th>Clicks</Table.Th>
                  <Table.Th>Conversions</Table.Th>
                  <Table.Th>Commission %</Table.Th>
                  <Table.Th>Total</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {stats.offers.map((o, i) => (
                  <Table.Tr key={i}>
                    <Table.Td>{o.offerName}</Table.Td>
                    <Table.Td>{o.clicks}</Table.Td>
                    <Table.Td>{o.conversions}</Table.Td>
                    <Table.Td>{o.commissionPercent}</Table.Td>
                    <Table.Td>${o.totalEarning.toFixed(2)}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </>
        )}
      </Modal>
    </>
  );
}
