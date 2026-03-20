'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Send, LayoutDashboard, Zap, Share2 } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Postiz', href: '/', icon: Send },
    { name: 'Zernio', href: '/zernio', icon: Zap },
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">
          <Share2 className="logo-icon" size={24} />
          <span>Social Hub</span>
        </div>
        <div className="nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={`nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
