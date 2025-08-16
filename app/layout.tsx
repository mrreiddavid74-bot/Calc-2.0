import './globals.css';
import Image from 'next/image';
import Link from 'next/link';

export const metadata = { title: 'Product Calculator' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div style={{ background: '#fff', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: 960, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link href="/">
              <Image src="/OP Logo.svg" alt="Company Logo" width={160} height={40} style={{ maxHeight: 40, height: 40, width: 'auto' }} priority />
            </Link>
            <div style={{ fontWeight: 600 }}>Product Calculator</div>
          </div>
        </div>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '16px' }}>
          {children}
        </div>
      </body>
    </html>
  );
}
