'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { showNotification } from '@/app/utils/notificationManager';

export default function PublisherSignup() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });

  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'publisher') {
      router.push('/publisher/dashboard');
    }
  }, [status, session, router]);

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (form.password !== form.confirmPassword) {
      showNotification({
        title: 'Signup Error',
        message: 'Passwords do not match',
        withClose: false,
      });
      setLoading(false);
      return;
    }

    if (!form.acceptedTerms) {
      showNotification({
        title: 'Signup Error',
        message: 'You must accept the terms and conditions',
        withClose: false,
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/publisher-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        let message = data.message || 'Signup failed';

        if (message === 'Email') message = 'Email is already in use';
        if (message === 'Missing') message = 'All fields are required';

        showNotification({
          title: 'Signup Error',
          message,
          withClose: false,
        });
        return;
      }

      showNotification({
        title: 'Signup Successful',
        message: 'Your account has been created.',
        withClose: false,
      });

      router.push('/auth/login');
    } catch {
      setLoading(false);
      showNotification({
        title: 'Signup Error',
        message: 'Something went wrong',
        withClose: false,
      });
    }
  };

  return (
    <div className='flex flex-col w-dvw h-dvh items-center justify-center'>
      <h1>Publisher Signup</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            required
          />
        </div>

        <div>
          <label>Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            required
          />
        </div>

        <div>
          <label>Company</label>
          <input
            type="text"
            value={form.company}
            onChange={(e) => handleChange('company', e.target.value)}
          />
        </div>

        <div>
          <label>Phone</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
        </div>

        <div>
          <label>Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => handleChange('password', e.target.value)}
            required
          />
        </div>

        <div>
          <label>Confirm Password</label>
          <input
            type="password"
            value={form.confirmPassword}
            onChange={(e) => handleChange('confirmPassword', e.target.value)}
            required
          />
        </div>

        <div>
          <label>
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={(e) => handleChange('acceptedTerms', e.target.checked)}
            />
            I accept the terms and conditions
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}
