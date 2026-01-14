'use client';

import { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { showNotification } from '@/app/utils/notificationManager';

export default function PublisherLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'publisher') {
      router.push('/publisher/dashboard');
    }
  }, [status, session, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await signIn('credentials', {
      redirect: false,
      email,
      password,
      loginType: 'publisher',
    });

    setLoading(false);

    if (res?.error) {
      showNotification({
        title: 'Login Error',
        message: res.error,
        withClose: false,
      });
      return;
    }

    showNotification({
      title: 'Login Successful',
      message: 'Welcome publisher.',
      withClose: false,
    });

    router.push('/publisher/dashboard');
  };

  return (
    <div className='flex flex-col w-dvw h-dvh items-center justify-center'>
      <h1>Publisher Login</h1>

      <form onSubmit={handleLogin}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Login'}
        </button>
      </form>
    </div>
  );
}
