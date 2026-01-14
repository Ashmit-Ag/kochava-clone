'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signIn } from 'next-auth/react';
import { showNotification } from '@/app/utils/notificationManager';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'admin') {
      router.push('/admin/dashboard');
    }
  }, [status, session, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
      loginType: 'admin',
    });

    setLoading(false);

    if (result?.error) {
      showNotification({
        title: 'Unauthorized',
        message: result.error,
        withClose: false,
      });
      return;
    }

    showNotification({
      title: 'Login successful',
      message: 'Welcome admin.',
      withClose: false,
    });

    router.push('/admin/dashboard');
  };

  return (
    <div className='w-dvw h-dvh flex flex-col items-center justify-center'>
      <h1>Admin Login</h1>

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
          {loading ? 'Authenticating…' : 'Login'}
        </button>
      </form>
    </div>
  );
}
