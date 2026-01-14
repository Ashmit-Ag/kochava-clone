'use client';

import {
  Card,
  Button,
  TextInput,
  Textarea,
  Notification,
  Stack,
} from '@mantine/core';
import { useState } from 'react';

export default function PublisherOffersPage() {
  const [form, setForm] = useState({ name: '', payout: '', geo: '', description: '', offer_url: '', expired_at: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDateChange = (date: Date | null) => {
    setForm((prev) => ({ ...prev, expired_at: date ? date.toISOString() : '' }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      // Add offer
      const res = await fetch('/api/offers/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          payout: form.payout,
          geo: form.geo,
          description: form.description,
          offer_url: form.offer_url
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.error || 'Failed to add offer');
        setLoading(false);
        return;
      }
      const offer = await res.json();
      // Store expiration if expired_at is set
      if (form.expired_at) {
        await fetch('/api/offers/expirations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ offer_id: offer.id, expired_at: form.expired_at }),
        });
      }
      setSuccess('Offer added successfully!');
      setForm({ name: '', payout: '', geo: '', description: '', offer_url: '', expired_at: '' });
    } catch {
      setError('Failed to add offer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <Card withBorder p="lg">
        {loading ? (
          <p>Loading</p>
        ) : (
          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <Stack gap="sm">
              <TextInput
                label="Offer Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="e.g. Amazon Affiliate Offer"
              />
  
              <TextInput
                label="Payout"
                name="payout"
                value={form.payout}
                onChange={handleChange}
                required
                placeholder="e.g. $2.50"
              />
  
              <TextInput
                label="Target Geo"
                name="geo"
                value={form.geo}
                onChange={handleChange}
                required
                placeholder="e.g. US, CA"
              />
  
              <TextInput
                label="Offer Link"
                name="offer_url"
                value={form.offer_url}
                onChange={handleChange}
                required
                placeholder="https://..."
              />

  
              <Textarea
                label="Description"
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                placeholder="Describe the offer and requirements."
                minRows={3}
              />
  
              {error && <Notification color="red">{error}</Notification>}
              {success && <Notification color="green">{success}</Notification>}
  
              <Button
                type="submit"
                loading={loading}
                fullWidth
                mt="md"
              >
                Add Offer
              </Button>
            </Stack>
          </form>
        )}
      </Card>
    </div>
  );
  
}
