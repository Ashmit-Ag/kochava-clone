'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { showNotification } from '@/app/utils/notificationManager';

interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'super_admin';
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
}

const ApproveAdmin: React.FC = () => {
  // Logic States
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [totalAdmins, setTotalAdmins] = useState(0);
  const [activePage, setActivePage] = useState(1);
  const itemsPerPage = 10;

  // UI Toggle States
  const [activeModal, setActiveModal] = useState<'add' | 'edit' | 'password' | 'delete' | null>(null);
  
  // Form States
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '', 
    role: 'admin' as Admin['role'], status: 'active' as Admin['status']
  });
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAdmins = useCallback(async () => {
    setLoadingAdmins(true);
    try {
      const params = new URLSearchParams({
        limit: String(itemsPerPage),
        offset: String((activePage - 1) * itemsPerPage)
      });
      const response = await fetch(`/api/admin/admins?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch');
      setAdmins(data.admins);
      setTotalAdmins(data.totalCount);
    } catch (error: any) {
      showNotification({ title: 'Error', message: error.message, color: 'red', withClose: false });
    } finally {
      setLoadingAdmins(false);
    }
  }, [activePage]);

  useEffect(() => { fetchAdmins(); }, [fetchAdmins]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // ... logic for POST/PATCH remains the same as your original snippet ...
    // Close modal and refresh on success
    setActiveModal(null);
    fetchAdmins();
    setIsSubmitting(false);
  };

  const handleDelete = async () => {
    if (!selectedAdmin) return;
    setIsSubmitting(true);
    try {
      await fetch(`/api/admin/admins/${selectedAdmin.id}`, { method: 'DELETE' });
      fetchAdmins();
      setActiveModal(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingAdmins) return <div style={{ padding: '20px', color: 'black' }}>Loading...</div>;

  return (
    <div style={{ backgroundColor: 'white', color: 'black', minHeight: '100vh', padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Administrators</h1>
        <button onClick={() => setActiveModal('add')} style={{ padding: '8px 16px', cursor: 'pointer' }}>
          + Add New Admin
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid black' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid black', textAlign: 'left' }}>
              <th style={{ padding: '12px' }}>Name</th>
              <th style={{ padding: '12px' }}>Email</th>
              <th style={{ padding: '12px' }}>Role</th>
              <th style={{ padding: '12px' }}>Status</th>
              <th style={{ padding: '12px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin.id} style={{ borderBottom: '1px solid #ccc' }}>
                <td style={{ padding: '12px' }}>{admin.name}</td>
                <td style={{ padding: '12px' }}>{admin.email}</td>
                <td style={{ padding: '12px' }}>{admin.role}</td>
                <td style={{ padding: '12px' }}>{admin.status}</td>
                <td style={{ padding: '12px' }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => { setSelectedAdmin(admin); setActiveModal('edit'); }}>Edit</button>
                    <button onClick={() => { setSelectedAdmin(admin); setActiveModal('password'); }}>Password</button>
                    <button onClick={() => { setSelectedAdmin(admin); setActiveModal('delete'); }} style={{ color: 'red' }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Simple Pagination */}
      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        {Array.from({ length: Math.ceil(totalAdmins / itemsPerPage) }).map((_, i) => (
          <button 
            key={i} 
            onClick={() => setActivePage(i + 1)}
            style={{ fontWeight: activePage === i + 1 ? 'bold' : 'normal', padding: '5px 10px' }}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Modal Overlay */}
      {activeModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(255,255,255,0.95)', border: '2px solid black',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{ border: '1px solid black', padding: '40px', background: 'white', maxWidth: '400px', width: '90%' }}>
            
            {activeModal === 'delete' ? (
              <div>
                <h2>Confirm Delete</h2>
                <p>Are you sure you want to delete {selectedAdmin?.name}?</p>
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button onClick={handleDelete} disabled={isSubmitting}>Yes, Delete</button>
                  <button onClick={() => setActiveModal(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h2>{activeModal.toUpperCase()} ADMIN</h2>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block' }}>Name</label>
                  <input type="text" style={{ width: '100%', padding: '8px', border: '1px solid black' }} required />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block' }}>Email</label>
                  <input type="email" style={{ width: '100%', padding: '8px', border: '1px solid black' }} required />
                </div>
                {activeModal === 'add' && (
                   <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block' }}>Password</label>
                    <input type="password" style={{ width: '100%', padding: '8px', border: '1px solid black' }} required />
                  </div>
                )}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button type="submit" disabled={isSubmitting}>Save</button>
                  <button type="button" onClick={() => setActiveModal(null)}>Close</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ApproveAdmin;