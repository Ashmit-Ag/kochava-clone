'use client';

import React, { useState, useEffect } from 'react';
import { showNotification } from '@/app/utils/notificationManager';

interface OfferFormData {
  name: string;
  payout: number | '';
  currency: string;
  geo: string;
  description: string;
  offer_url: string;
  publisher_ids: string[];
  default_commission_percent?: number | '';
  default_commission_cut?: number | '';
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

const AddOfferForm: React.FC = () => {
  const [form, setForm] = useState<OfferFormData>({
    name: '',
    payout: '',
    currency: 'USD',
    geo: '',
    description: '',
    offer_url: '',
    publisher_ids: [],
    default_commission_percent: '',
    default_commission_cut: '',
  });

  const [loading, setLoading] = useState(false);
  const [publisherOptions, setPublisherOptions] = useState<PublisherOption[]>([]);
  const [fetchingPublishers, setFetchingPublishers] = useState(true);

  useEffect(() => {
    const fetchPublishers = async () => {
      try {
        const res = await fetch('/api/admin/publisher');
        const data = await res.json();
        const options = data.map((pub: Publisher) => ({
          value: String(pub.id),
          label: pub.name || pub.email || `Publisher ${pub.id}`,
        }));
        setPublisherOptions(options);
      } catch (error) {
        console.error('Failed to load publishers', error);
        showNotification({ title: 'Error', message: 'Could not load publisher list.', color: 'red', withClose:false  });
      } finally {
        setFetchingPublishers(false);
      }
    };
    fetchPublishers();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    if (!form.name || form.payout === '' || !form.currency || !form.geo || !form.offer_url || !form.description) {
      showNotification({ title: 'Validation Error', message: 'Please fill in all fields', color: 'red', withClose:false  });
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/admin/offers/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to create offer');

      showNotification({ title: 'Success!', message: `Offer "${form.name}" created successfully.`, color: 'green', withClose:false  });

      setForm({
        name: '', payout: '', currency: 'USD', geo: '', description: '',
        offer_url: '', publisher_ids: [], default_commission_percent: '', default_commission_cut: '',
      });
    } catch (error) {
      showNotification({ title: 'Error', message: 'Something went wrong. Try again.', color: 'red', withClose:false });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { border: '1px solid black', padding: '8px', color: 'black', backgroundColor: 'white' };
  const labelStyle = { display: 'block', marginBottom: '4px', fontWeight: 'bold' };
  const rowStyle = { display: 'flex', gap: '20px', marginBottom: '15px' };

  return (
    <div style={{ backgroundColor: 'white', color: 'black', padding: '20px', minHeight: '100vh' }}>
      <form onSubmit={handleSubmit} style={{ maxWidth: '800px' }}>
        <div style={{ marginBottom: '15px' }}>
          <label style={labelStyle}>Offer Name</label>
          <input
            style={{ ...inputStyle, width: '100%' }}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div style={rowStyle}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Payout</label>
            <input
              type="number"
              style={{ ...inputStyle, width: '100%' }}
              value={form.payout}
              onChange={(e) => setForm({ ...form, payout: Number(e.target.value) })}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Currency</label>
            <select
              style={{ ...inputStyle, width: '100%' }}
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            >
              {['USD', 'EUR', 'GBP', 'INR'].map(curr => <option key={curr} value={curr}>{curr}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={labelStyle}>Target Geo</label>
          <input
            style={{ ...inputStyle, width: '100%' }}
            value={form.geo}
            onChange={(e) => setForm({ ...form, geo: e.target.value })}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={labelStyle}>Offer URL</label>
          <input
            type="url"
            style={{ ...inputStyle, width: '100%' }}
            value={form.offer_url}
            onChange={(e) => setForm({ ...form, offer_url: e.target.value })}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={labelStyle}>Description</label>
          <textarea
            style={{ ...inputStyle, width: '100%', minHeight: '100px' }}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={labelStyle}>Select Publishers (Hold Ctrl/Cmd to select multiple)</label>
          <select
            multiple
            style={{ ...inputStyle, width: '100%', height: '120px' }}
            value={form.publisher_ids}
            onChange={(e) => {
              const values = Array.from(e.target.selectedOptions, option => option.value);
              setForm({ ...form, publisher_ids: values });
            }}
          >
            {fetchingPublishers ? <option>Loading...</option> : 
              publisherOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)
            }
          </select>
        </div>

        <div style={rowStyle}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Default Commission %</label>
            <input
              type="number"
              style={{ ...inputStyle, width: '100%' }}
              value={form.default_commission_percent}
              onChange={(e) => setForm({ ...form, default_commission_percent: Number(e.target.value) })}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Default Commission Cut</label>
            <input
              type="number"
              style={{ ...inputStyle, width: '100%' }}
              value={form.default_commission_cut}
              onChange={(e) => setForm({ ...form, default_commission_cut: Number(e.target.value) })}
            />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            backgroundColor: 'black', 
            color: 'white', 
            padding: '10px 20px', 
            border: 'none', 
            cursor: 'pointer',
            marginTop: '10px'
          }}
        >
          {loading ? 'Creating...' : 'Create Offer'}
        </button>
      </form>
    </div>
  );
};

export default AddOfferForm;