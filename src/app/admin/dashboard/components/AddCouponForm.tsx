'use client';

import React, { useState, useEffect } from 'react';
import {
  TextInput,
  Textarea,
  Button,
  Select,
  NumberInput,
  MultiSelect,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { showNotification } from '@/app/utils/notificationManager';

interface Offer {
  id: number;
  name: string;
}

interface Publisher {
  id: number;
  name?: string;
  email?: string;
}

interface PublisherOption {
  label: string;
  value: string;
}

interface CouponFormData {
  code: string;
  description: string;
  discount: number | '';
  discountType: 'percentage' | 'fixed_amount' | '';
  offer_id: string | null;
  valid_from: Date | null;
  valid_to: Date | null;
  publisher_ids: string[];
}

const AddCouponForm: React.FC = () => {
  const [form, setForm] = useState<CouponFormData>({
    code: '',
    description: '',
    discount: '',
    discountType: '',
    offer_id: null,
    valid_from: null,
    valid_to: null,
    publisher_ids: [],
  });

  const [offers, setOffers] = useState<Offer[]>([]);
  const [publisherOptions, setPublisherOptions] = useState<PublisherOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await fetch('/api/admin/offers');
        const data = await res.json();
        if (!res.ok) throw new Error();
        setOffers(data.offers || []);
      } catch {
        showNotification({
          title: 'Error',
          message: 'Failed to load offers',
          color: 'red',
          withClose: false,
        });
      }
    };
    fetchOffers();
  }, []);

  useEffect(() => {
    const fetchPublishers = async () => {
      try {
        const res = await fetch('/api/admin/publisher');
        const data = await res.json();
        setPublisherOptions(
          data.map((p: Publisher) => ({
            value: String(p.id),
            label: p.name || p.email || `Publisher ${p.id}`,
          }))
        );
      } catch {
        showNotification({
          title: 'Error',
          message: 'Failed to load publishers',
          color: 'red',
          withClose: false,
        });
      }
    };
    fetchPublishers();
  }, []);

  const handleChange = (field: keyof CouponFormData, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { code, description, discount, discountType, offer_id, valid_to } = form;

    if (!code || !description || discount === '' || !discountType || !offer_id || !valid_to) {
      showNotification({
        title: 'Validation Error',
        message: 'Please fill all required fields',
        color: 'red',
        withClose: false,
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/coupons/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error();

      showNotification({
        title: 'Success',
        message: 'Coupon added successfully',
        color: 'green',
        withClose: false,
      });

      setForm({
        code: '',
        description: '',
        discount: '',
        discountType: '',
        offer_id: null,
        valid_from: null,
        valid_to: null,
        publisher_ids: [],
      });
    } catch {
      showNotification({
        title: 'Error',
        message: 'Failed to add coupon',
        color: 'red',
        withClose: false,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <TextInput
        label="Coupon Code"
        value={form.code}
        onChange={(e) => handleChange('code', e.currentTarget.value)}
      />

      <Textarea
        label="Description"
        value={form.description}
        onChange={(e) => handleChange('description', e.currentTarget.value)}
      />

      <NumberInput
        label="Discount"
        value={form.discount}
        onChange={(v) => handleChange('discount', v || '')}
        min={0}
      />

      <Select
        label="Discount Type"
        data={[
          { value: 'percentage', label: 'Percentage' },
          { value: 'fixed_amount', label: 'Fixed Amount' },
        ]}
        value={form.discountType}
        onChange={(v) => handleChange('discountType', v || '')}
      />

      <Select
        label="Offer"
        data={offers.map((o) => ({
          value: o.id.toString(),
          label: o.name,
        }))}
        value={form.offer_id}
        onChange={(v) => handleChange('offer_id', v)}
      />

      <MultiSelect
        label="Publishers"
        data={publisherOptions}
        value={form.publisher_ids}
        onChange={(v) => handleChange('publisher_ids', v)}
      />

      <DateInput
        label="Valid From"
        value={form.valid_from}
        onChange={(v) => handleChange('valid_from', v)}
      />

      <DateInput
        label="Valid To"
        value={form.valid_to}
        onChange={(v) => handleChange('valid_to', v)}
      />

      <Button type="submit" loading={loading}>
        Add Coupon
      </Button>
    </form>
  );
};

export default AddCouponForm;
