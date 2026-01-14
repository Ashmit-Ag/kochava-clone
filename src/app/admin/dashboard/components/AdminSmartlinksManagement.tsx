'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Text,
  Table,
  TextInput,
  Select,
  Pagination,
  Button,
} from '@mantine/core';
import { showNotification } from '@/app/utils/notificationManager';

interface Smartlink {
  id: string;
  name: string;
  url: string;
  creationDate: string;
  createdBy: string;
  status: 'pending' | 'active' | 'terminated';
}

interface SmartlinksApiResponse {
  data: Smartlink[];
  totalPages: number;
  totalFilteredItems: number;
}

export default function AdminSmartlinksManagement() {
  const [smartlinks, setSmartlinks] = useState<Smartlink[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'pending' | 'active' | 'terminated'>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchSmartlinks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);
      params.append('page', String(page));

      const res = await fetch(`/api/admin/smartlinks?${params}`);
      if (!res.ok) throw new Error('Failed to fetch smartlinks');

      const data: SmartlinksApiResponse = await res.json();
      setSmartlinks(data.data);
      setTotalPages(data.totalPages);
    } catch (e) {
      showNotification({
        title: 'Error',
        message: 'Failed to load smartlinks',
        color: 'red',
        withClose: false,
      });
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    fetchSmartlinks();
  }, [fetchSmartlinks]);

  const updateStatus = async (id: string, newStatus: 'active' | 'terminated') => {
    try {
      const res = await fetch(`/api/admin/smartlinks/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error();
      await fetchSmartlinks();
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to update smartlink',
        color: 'red',
        withClose: false,
      });
    }
  };

  if (loading) {
    return <Text>Loading...</Text>;
  }

  return (
    <>
      <TextInput
        placeholder="Search smartlinks"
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
          { value: 'active', label: 'Active' },
          { value: 'terminated', label: 'Terminated' },
        ]}
        value={status}
        onChange={(v) => {
          setStatus(v as any);
          setPage(1);
        }}
      />

      {smartlinks.length === 0 ? (
        <Text>No smartlinks found.</Text>
      ) : (
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>URL</Table.Th>
              <Table.Th>Created</Table.Th>
              <Table.Th>By</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {smartlinks.map((s) => (
              <Table.Tr key={s.id}>
                <Table.Td>{s.name}</Table.Td>
                <Table.Td>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    Visit
                  </a>
                </Table.Td>
                <Table.Td>{new Date(s.creationDate).toLocaleDateString()}</Table.Td>
                <Table.Td>{s.createdBy}</Table.Td>
                <Table.Td>{s.status}</Table.Td>
                <Table.Td>
                  {s.status === 'pending' && (
                    <Button size="xs" onClick={() => updateStatus(s.id, 'active')}>
                      Approve
                    </Button>
                  )}
                  {s.status === 'active' && (
                    <Button size="xs" onClick={() => updateStatus(s.id, 'terminated')}>
                      Terminate
                    </Button>
                  )}
                  {s.status === 'terminated' && (
                    <Button size="xs" onClick={() => updateStatus(s.id, 'active')}>
                      Activate
                    </Button>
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
    </>
  );
}
