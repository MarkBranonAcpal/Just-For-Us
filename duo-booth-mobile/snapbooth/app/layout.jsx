import './globals.css';
import { Bricolage_Grotesque } from 'next/font/google';
import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { Logout } from '@/components/Client';
const font = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font' });
export const metadata = { title: 'Duo Booth', description: 'A photo booth for two, even when you are apart.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#e9e1ff' };
export default async function Layout({ children }) {
  const u = await getUser();
  return (
    <html lang="en"><body className={font.variable}>
      <nav>
        <Link className="logo" href="/">duo booth</Link>
        <div>
          {u ? <>
            <Link href="/dashboard">Dashboard</Link>
            {u.role === 'ADMIN' && <Link href="/admin">Admin</Link>}
            <Logout />
          </> : <><Link href="/login">Log in</Link><Link className="btn sm" href="/register">Sign up</Link></>}
        </div>
      </nav>
      <main>{children}</main>
    </body></html>
  );
}
