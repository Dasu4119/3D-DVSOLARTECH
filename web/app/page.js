'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  return (
    <div className="home-page">
      <section className="hero">
        <h1>Welcome to Solar Platform</h1>
        <p>Design, analyze, and optimize your solar systems with our 3D designer and AI-powered analytics.</p>
        
        {!isLoggedIn ? (
          <div className="cta-buttons">
            <Link href="/auth/login" className="btn btn-primary">Login</Link>
            <Link href="/auth/register" className="btn btn-secondary">Sign Up</Link>
          </div>
        ) : (
          <div className="cta-buttons">
            <Link href="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
            <Link href="/designer" className="btn btn-secondary">Start Designing</Link>
          </div>
        )}
      </section>

      <section className="features">
        <h2>Features</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <h3>🎨 3D Designer</h3>
            <p>Visualize and design solar arrays in interactive 3D space</p>
          </div>
          <div className="feature-card">
            <h3>📊 Analytics</h3>
            <p>Get detailed analysis and performance metrics for your systems</p>
          </div>
          <div className="feature-card">
            <h3>🤖 AI Assistant</h3>
            <p>Get AI-powered recommendations and optimization suggestions</p>
          </div>
          <div className="feature-card">
            <h3>📄 Reports</h3>
            <p>Generate professional PDF reports for your projects</p>
          </div>
        </div>
      </section>
    </div>
  );
}
