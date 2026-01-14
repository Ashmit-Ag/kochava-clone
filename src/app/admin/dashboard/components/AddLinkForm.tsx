"use client";
import React, { useEffect, useState } from 'react';
import { Button, Select, MultiSelect } from '@mantine/core';
import { showNotification } from '@/app/utils/notificationManager';

interface AddLinkFormState {
  offer_id: string;
  publisher_ids: string[];
  name: string;
}

export default function AddLinkForm() {
  const [offers, setOffers] = useState<{ value: string; label: string }[]>([]);
  const [publisherOptions, setPublisherOptions] = useState<{ value: string; label: string }[]>([]);
  const [form, setForm] = useState<AddLinkFormState>({
    offer_id: '',
    publisher_ids: [],
    name: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/admin/offers')
      .then(res => res.json())
      .then(data => {
        setOffers(
          (data.offers || []).map((o: { id: string | number; name: string }) => ({
            value: String(o.id),
            label: o.name,
          }))
        );
      });
  }, []);

  useEffect(() => {
    if (!form.offer_id) {
      setPublisherOptions([]);
      return;
    }
    fetch(`/api/admin/offer_publishers/by-offer?offer_id=${form.offer_id}`)
      .then(res => res.json())
      .then(data => {
        const pubs = data.publishers || [];
        setPublisherOptions(
          pubs.map((p: { id: string | number; name?: string; email?: string }) => ({
            value: String(p.id),
            label: p.name || p.email || `Publisher ${p.id}`,
          }))
        );
      });
  }, [form.offer_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/admin/links/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add link');

      showNotification({
        title: 'Success',
        message: data.message || 'Links added successfully.',
        color: 'green',
        withClose: false,
      });

      setForm({ offer_id: '', publisher_ids: [], name: '' });
    } catch (err) {
      showNotification({
        title: 'Error',
        message: err instanceof Error ? err.message : 'Failed to add link',
        color: 'red',
        withClose: false,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Select
        label="Select Offer"
        data={offers}
        value={form.offer_id}
        onChange={value => setForm({ ...form, offer_id: value || '' })}
        required
      />

      <MultiSelect
        label="Select Publishers"
        data={publisherOptions}
        value={form.publisher_ids}
        onChange={value => setForm({ ...form, publisher_ids: value })}
        required
      />

      <input
        type="text"
        placeholder="Link Name"
        value={form.name}
        onChange={e => setForm({ ...form, name: e.target.value })}
      />

      <Button
        type="submit"
        loading={loading}
        disabled={!form.offer_id || form.publisher_ids.length === 0}
      >
        Add Link
      </Button>
    </form>
  );
}
