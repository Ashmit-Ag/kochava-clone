// Import styles of packages that you've installed.
// All packages except `@mantine/hooks` require styles imports
import '@mantine/core/styles.css';

import { createTheme, MantineProvider } from '@mantine/core';
// import PublisherSignup from './signup/page';
import Link from 'next/link';

const theme = createTheme({
  /** Put your mantine theme override here */
});

export default function App() {
  return (
    <div className='flex w-dvw h-dvh justify-center items-center flex-col gap-5'>
      <Link href={'/auth/login'}>Publisher Login</Link>
      <Link href={'/auth/admin/login'}>Admin Login</Link>
    </div>
  );
}