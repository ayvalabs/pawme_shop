'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Package, ShoppingBag, Users, Mail, BarChart3, PawPrint } from 'lucide-react';
import { useEffect } from 'react';

const navItems = [
  { href: '/admin', icon: BarChart3, label: 'Overview' },
  { href: '/admin/products', icon: Package, label: 'Products' },
  { href: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { href: '/admin/customers', icon: Users, label: 'Customers' },
  { href: '/admin/emails', icon: Mail, label: 'Emails' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { shopUser, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    console.log('Admin layout check:', { loading, shopUser, userEmail: shopUser?.email, isAdmin: shopUser?.isAdmin });
    if (!loading && (!shopUser || !shopUser.isAdmin)) {
      console.log('Redirecting to home - not admin or no shopUser');
      router.push('/');
    }
  }, [shopUser, loading, router]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh] text-gray-400">Loading...</div>;
  }

  if (!shopUser?.isAdmin) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center gap-2 mb-6">
        <PawPrint className="w-5 h-5 text-primary" />
        <h1 className="text-lg font-bold text-gray-900">Admin Dashboard</h1>
      </div>

      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/admin' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </div>

      {children}
    </div>
  );
}
