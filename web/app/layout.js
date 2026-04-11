import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Solar Platform',
  description: 'Complete Solar Design & Analytics Platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <div className="container">
            <h1>☀️ Solar Platform</h1>
            <div className="nav-links">
              <Link href="/">Home</Link>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/designer">3D Designer</Link>
              <Link href="/profile">Profile</Link>
            </div>
          </div>
        </nav>
        <main className="main-content">
          {children}
        </main>
        <footer className="footer">
          <p>&copy; 2024 Solar Platform. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
