'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Text,
  Table,
  TextInput,
  Select,
  Pagination,
  Modal,
  Button,
  NumberInput,
  Textarea,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useDisclosure } from '@mantine/hooks';
import { showNotification } from '@/app/utils/notificationManager';

interface Coupon {
  id: string;
  code: string;
  description: string;
  discount: number;
  discountType: 'percentage' | 'fixed_amount';
  offerId: string;
  offerName: string;
  publisherIds: string[];
  publisherNames: string[];
  validFrom: string;
  validTo: string;
  status: 'pending' | 'active' | 'expired' | 'terminated';
}

interface CouponsListApiResponse {
  coupons: Coupon[];
  totalCount: number;
}

export default function AllCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] =
    useState<'all' | 'pending' | 'active' | 'expired' | 'terminated'>('all');

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const [editOpen, { open, close }] = useDisclosure(false);
  const [editing, setEditing] = useState<Coupon | null>(null);

  const totalPages = useMemo(
    () => Math.ceil(total / limit),
    [total]
  );

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(limit),
        offset: String((page - 1) * limit),
      });
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);

      const res = await fetch(`/api/admin/coupons?${params}`);
      if (!res.ok) throw new Error('Failed to fetch coupons');

      const data: CouponsListApiResponse = await res.json();

      setCoupons(
        data.coupons.map(c => ({
          ...c,
          status:
            c.status !== 'terminated' && new Date(c.validTo) < new Date()
              ? 'expired'
              : c.status,
        }))
      );
      setTotal(data.totalCount);
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to load coupons',
        color: 'red',
        withClose: false,
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const updateStatus = async (
    id: string,
    newStatus: 'active' | 'terminated'
  ) => {
    try {
      const res = await fetch(`/api/admin/coupons/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      fetchCoupons();
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to update coupon status',
        color: 'red',
        withClose: false,
      });
    }
  };

  const saveEdit = async () => {
    if (!editing) return;

    try {
      const res = await fetch(`/api/admin/coupons/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      if (!res.ok) throw new Error();

      fetchCoupons();
      close();
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to save coupon',
        color: 'red',
        withClose: false,
      });
    }
  };

  if (loading) return <Text>Loading...</Text>;

  return (
    <>
      <TextInput
        placeholder="Search coupons"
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
          { value: 'expired', label: 'Expired' },
          { value: 'terminated', label: 'Terminated' },
        ]}
        value={status}
        onChange={(v) => {
          setStatus(v as any);
          setPage(1);
        }}
      />

      {coupons.length === 0 ? (
        <Text>No coupons found.</Text>
      ) : (
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Code</Table.Th>
              <Table.Th>Description</Table.Th>
              <Table.Th>Discount</Table.Th>
              <Table.Th>Offer</Table.Th>
              <Table.Th>Publishers</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {coupons.map(c => (
              <Table.Tr key={c.id}>
                <Table.Td>{c.code}</Table.Td>
                <Table.Td>{c.description}</Table.Td>
                <Table.Td>
                  {c.discountType === 'percentage'
                    ? `${c.discount}%`
                    : `$${c.discount}`}
                </Table.Td>
                <Table.Td>{c.offerName}</Table.Td>
                <Table.Td>{c.publisherNames.join(', ')}</Table.Td>
                <Table.Td>{c.status}</Table.Td>
                <Table.Td>
                  <Button size="xs" onClick={() => { setEditing(c); open(); }}>
                    Edit
                  </Button>{' '}
                  {c.status !== 'active' && (
                    <Button size="xs" onClick={() => updateStatus(c.id, 'active')}>
                      Activate
                    </Button>
                  )}
                  {c.status === 'active' && (
                    <Button size="xs" onClick={() => updateStatus(c.id, 'terminated')}>
                      Terminate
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

      <Modal opened={editOpen} onClose={close} title="Edit Coupon">
        {editing && (
          <>
            <TextInput
              label="Code"
              value={editing.code}
              onChange={(e) =>
                setEditing({ ...editing, code: e.currentTarget.value })
              }
            />
            <Textarea
              label="Description"
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.currentTarget.value })
              }
            />
            <NumberInput
              label="Discount"
              value={editing.discount}
              onChange={(v) =>
                setEditing({ ...editing, discount: Number(v) })
              }
            />
            <Select
              label="Discount Type"
              data={[
                { value: 'percentage', label: 'Percentage' },
                { value: 'fixed_amount', label: 'Fixed Amount' },
              ]}
              value={editing.discountType}
              onChange={(v) =>
                setEditing({
                  ...editing,
                  discountType: v as any,
                })
              }
            />
            <DateInput
              label="Valid From"
              value={new Date(editing.validFrom)}
              onChange={(d) =>
                setEditing({ ...editing, validFrom: d?.toString() || '' })
              }
            />
            <DateInput
              label="Valid To"
              value={new Date(editing.validTo)}
              onChange={(d) =>
                setEditing({ ...editing, validTo: d?.toString() || '' })
              }
            />
            <Button mt="sm" onClick={saveEdit}>
              Save
            </Button>
          </>
        )}
      </Modal>
    </>
  );
}
