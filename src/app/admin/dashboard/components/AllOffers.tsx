'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { showNotification } from '@/app/utils/notificationManager';

// --- Types & Helpers ---
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

interface Commission {
  name: string;
  publisher_id: string;
  commission_percent?: string;
  commission_cut?: string;
}

interface Offer {
  id: string;
  name: string;
  advertisers: string | string[];
  payout: number;
  currency: string;
  status: 'pending' | 'active' | 'expired';
  creationDate: string;
  clicks: number;
  conversions: number;
  description: string;
  offer_url: string;
  geo: string;
  commissions?: Commission[];
}

const AllOffers: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInputValue, setSearchInputValue] = useState('');
  const debouncedSearchQuery = useDebounce(searchInputValue, 500);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'active' | 'expired'>('all');
  const [activePage, setActivePage] = useState(1);
  const itemsPerPage = 20;

  // Modal States
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [advertiserForm, setAdvertiserForm] = useState<{
    name: string;
    commission_cut: string;
    commission_percent?: string;
    publisher_id?: string;
  } | null>(null);

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/offers?limit=100&offset=0`);
      if (!response.ok) throw new Error('Failed to fetch');
      const result = await response.json();
      setOffers(result.offers);
    } catch (err) {
      showNotification({ title: 'Error', message: 'Failed to load offers', color: 'red', withClose: false });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOffers(); }, [fetchOffers]);

  // Frontend filtering logic
  const filteredOffers = useMemo(() => {
    let temp = offers;
    if (filterStatus !== 'all') temp = temp.filter(o => o.status === filterStatus);
    if (debouncedSearchQuery) {
      const q = debouncedSearchQuery.toLowerCase();
      temp = temp.filter(o => 
        o.name?.toLowerCase().includes(q) || 
        o.description?.toLowerCase().includes(q)
      );
    }
    return temp;
  }, [offers, filterStatus, debouncedSearchQuery]);

  const paginatedOffers = filteredOffers.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);
  const totalPages = Math.ceil(filteredOffers.length / itemsPerPage);

  const updateOfferStatus = async (id: string, newStatus: 'active' | 'expired') => {
    try {
      const res = await fetch(`/api/admin/offers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOffers(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
        showNotification({ title: 'Success', message: `Offer ${newStatus}`, color: 'green', withClose: false });
      }
    } catch (err) {
      showNotification({ title: 'Error', message: 'Update failed', color: 'red', withClose: false });
    }
  };

  // Styles
  const containerStyle = { padding: '20px', backgroundColor: 'white', color: 'black', minHeight: '100vh' };
  const inputStyle = { padding: '8px', border: '1px solid black', backgroundColor: 'white', color: 'black' };
  const tableStyle = { width: '100%', borderCollapse: 'collapse' as const, marginTop: '20px' };
  const thTdStyle = { border: '1px solid black', padding: '10px', textAlign: 'left' as const };
  const btnStyle = { padding: '4px 8px', border: '1px solid black', cursor: 'pointer', backgroundColor: 'white', fontSize: '12px' };
  const modalOverlay = { position: 'fixed' as const, top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 };
  const modalContent = { backgroundColor: 'white', padding: '20px', border: '2px solid black', width: '90%', maxWidth: '500px', color: 'black' };

  if (loading) return <div style={containerStyle}>Loading offers...</div>;

  return (
    <div style={containerStyle}>
      <h2 style={{ borderBottom: '2px solid black', paddingBottom: '10px' }}>All Offers</h2>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input
          style={{ ...inputStyle, flex: 1 }}
          placeholder="Search offers..."
          value={searchInputValue}
          onChange={(e) => setSearchInputValue(e.target.value)}
        />
        <select
          style={inputStyle}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {/* Table */}
      <table style={tableStyle}>
        <thead>
          <tr style={{ backgroundColor: '#eeeeee' }}>
            <th style={thTdStyle}>Name</th>
            <th style={thTdStyle}>Advertisers</th>
            <th style={thTdStyle}>Payout</th>
            <th style={thTdStyle}>Stats</th>
            <th style={thTdStyle}>Status</th>
            <th style={thTdStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedOffers.map(offer => (
            <tr key={offer.id}>
              <td style={thTdStyle}>{offer.name}</td>
              <td style={thTdStyle}>
                {String(offer.advertisers).split(',').map((adv, i) => (
                  <button key={i} style={{ ...btnStyle, marginRight: '4px' }}>{adv.trim()}</button>
                ))}
              </td>
              <td style={thTdStyle}>{offer.payout} {offer.currency}</td>
              <td style={thTdStyle}>{offer.clicks} CL / {offer.conversions} CONV</td>
              <td style={thTdStyle}>{offer.status.toUpperCase()}</td>
              <td style={thTdStyle}>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button style={btnStyle} onClick={() => setEditingOffer(offer)}>Edit</button>
                  {offer.status === 'pending' && <button style={{...btnStyle, color: 'green'}} onClick={() => updateOfferStatus(offer.id, 'active')}>Approve</button>}
                  {offer.status === 'active' && <button style={{...btnStyle, color: 'red'}} onClick={() => updateOfferStatus(offer.id, 'expired')}>Expire</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div style={{ marginTop: '20px', display: 'flex', gap: '5px' }}>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
          <button 
            key={p} 
            style={{ ...btnStyle, backgroundColor: activePage === p ? 'black' : 'white', color: activePage === p ? 'white' : 'black' }}
            onClick={() => setActivePage(p)}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Edit Modal (Simplified Version) */}
      {editingOffer && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <h3>Edit Offer</h3>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block' }}>Name</label>
              <input 
                style={{ ...inputStyle, width: '100%' }} 
                value={editingOffer.name} 
                onChange={(e) => setEditingOffer({...editingOffer, name: e.target.value})}
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block' }}>URL</label>
              <input 
                style={{ ...inputStyle, width: '100%' }} 
                value={editingOffer.offer_url} 
                onChange={(e) => setEditingOffer({...editingOffer, offer_url: e.target.value})}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button style={{ ...btnStyle, flex: 1, backgroundColor: 'black', color: 'white' }} onClick={() => setEditingOffer(null)}>Save</button>
              <button style={{ ...btnStyle, flex: 1 }} onClick={() => setEditingOffer(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllOffers;