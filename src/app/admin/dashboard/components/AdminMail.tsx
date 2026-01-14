'use client';

import React, { useState } from 'react';
import { showNotification } from '@/app/utils/notificationManager';

export default function AdminMail() {
  const [form, setForm] = useState({
    host: '',
    port: '',
    secure: false,
    user: '',
    pass: '',
    from: '',
  });

  const [testEmail, setTestEmail] = useState('');
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingTest, setLoadingTest] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm({ 
      ...form, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };

  const saveSettings = async () => {
    setLoadingSave(true);
    try {
      const res = await fetch('/api/admin/smtp', {
        method: 'POST',
        body: JSON.stringify({ ...form, port: Number(form.port), secure: form.secure }),
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await res.json();
      if (res.ok) {
        showNotification({ title: 'Success', message: 'SMTP settings saved.', color: 'green', withClose: false });
      } else {
        throw new Error(data.error || 'Failed to save settings');
      }
    } catch (error) {
      showNotification({ title: 'Error', message: 'Failed to save. Try again.', color: 'red', withClose: false });
    } finally {
      setLoadingSave(false);
    }
  };

  const sendTest = async () => {
    if (!testEmail) {
      showNotification({ title: 'Validation Error', message: 'Enter a recipient email.', color: 'red', withClose: false });
      return;
    }
    setLoadingTest(true);
    try {
      const res = await fetch('/api/admin/smtp', {
        method: 'PUT',
        body: JSON.stringify({ to: testEmail }),
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        showNotification({ title: 'Sent!', message: `Test email sent to ${testEmail}`, color: 'green', withClose: false });
      } else {
        throw new Error('Failed to send');
      }
    } catch (error) {
      showNotification({ title: 'Error', message: 'Failed to send test email.', color: 'red', withClose: false });
    } finally {
      setLoadingTest(false);
    }
  };

  // Basic Styles
  const containerStyle = { padding: '20px', backgroundColor: 'white', color: 'black', minHeight: '100vh' };
  const sectionStyle = { maxWidth: '600px', marginBottom: '40px' };
  const fieldStyle = { marginBottom: '15px' };
  const labelStyle = { display: 'block', fontWeight: 'bold', marginBottom: '5px' };
  const inputStyle = { width: '100%', padding: '8px', border: '1px solid black', backgroundColor: 'white', color: 'black' };
  const buttonStyle = { padding: '10px 20px', backgroundColor: 'black', color: 'white', border: 'none', cursor: 'pointer' };

  return (
    <div style={containerStyle}>
      <div style={sectionStyle}>
        <h2 style={{ borderBottom: '1px solid black', paddingBottom: '10px' }}>SMTP Settings</h2>
        
        <div style={fieldStyle}>
          <label style={labelStyle}>SMTP Host</label>
          <input 
            style={inputStyle} 
            name="host" 
            value={form.host} 
            onChange={handleChange} 
            placeholder="e.g., smtp.example.com" 
          />
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Port</label>
          <input 
            style={inputStyle} 
            type="number" 
            name="port" 
            value={form.port} 
            onChange={handleChange} 
            placeholder="587" 
          />
        </div>

        <div style={fieldStyle}>
          <label style={{ ...labelStyle, display: 'inline-flex', alignItems: 'center', fontWeight: 'normal' }}>
            <input 
              type="checkbox" 
              name="secure" 
              checked={form.secure} 
              onChange={handleChange} 
              style={{ marginRight: '10px' }}
            />
            Use SSL/TLS (secure connection)
          </label>
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>SMTP User (Email)</label>
          <input 
            style={inputStyle} 
            type="email" 
            name="user" 
            value={form.user} 
            onChange={handleChange} 
          />
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Password / App Password</label>
          <input 
            style={inputStyle} 
            type="password" 
            name="pass" 
            value={form.pass} 
            onChange={handleChange} 
          />
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>From Email Address</label>
          <input 
            style={inputStyle} 
            type="email" 
            name="from" 
            value={form.from} 
            onChange={handleChange} 
          />
        </div>

        <button 
          onClick={saveSettings} 
          disabled={loadingSave} 
          style={buttonStyle}
        >
          {loadingSave ? 'Saving...' : 'Save SMTP Settings'}
        </button>
      </div>

      <div style={sectionStyle}>
        <h3 style={{ borderBottom: '1px solid black', paddingBottom: '10px' }}>Send Test Email</h3>
        <div style={fieldStyle}>
          <label style={labelStyle}>Recipient Email</label>
          <input 
            style={inputStyle} 
            type="email" 
            value={testEmail} 
            onChange={(e) => setTestEmail(e.target.value)} 
            placeholder="recipient@example.com"
          />
        </div>
        <button 
          onClick={sendTest} 
          disabled={loadingTest} 
          style={buttonStyle}
        >
          {loadingTest ? 'Sending...' : 'Send Test Email'}
        </button>
      </div>
    </div>
  );
}