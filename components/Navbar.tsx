'use client';

import Link from 'next/link';
import { useState } from 'react';
import Image from 'next/image';
import { ShoppingCart, User, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCartStore } from '@/lib/store';

export default function Navbar() {
  const { user, shopUser, signOut } = useAuth();
  const totalItems = useCartStore((s) => s.totalItems());
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image src="/favicon.svg" alt="PawMe" width={36} height={36} className="rounded-lg" />
            <span className="text-xl font-bold text-gray-900">
              PawMe <span className="text-primary">Shop</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/products" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              All Products
            </Link>
            <Link href="/products?category=toys" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              Toys
            </Link>
            <Link href="/products?category=food" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              Food & Treats
            </Link>
            <Link href="/products?category=accessories" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              Accessories
            </Link>
            <Link href="/products?category=grooming" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              Grooming
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="relative p-2 text-gray-600 hover:text-primary transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 text-gray-600 hover:text-primary transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden sm:inline text-sm font-medium">
                    {shopUser?.name?.split(' ')[0] || 'Account'}
                  </span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <Link
                      href="/account"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      My Account
                    </Link>
                    <Link
                      href="/account/orders"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      My Orders
                    </Link>
                    {shopUser?.isAdmin && (
                      <Link
                        href="/admin"
                        className="block px-4 py-2 text-sm text-primary font-medium hover:bg-primary/5"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={() => {
                        signOut();
                        setUserMenuOpen(false);
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors"
              >
                Sign In
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <nav className="px-4 py-4 space-y-3">
            <Link href="/products" className="block text-sm font-medium text-gray-700 hover:text-primary" onClick={() => setMobileOpen(false)}>
              All Products
            </Link>
            <Link href="/products?category=toys" className="block text-sm font-medium text-gray-700 hover:text-primary" onClick={() => setMobileOpen(false)}>
              Toys
            </Link>
            <Link href="/products?category=food" className="block text-sm font-medium text-gray-700 hover:text-primary" onClick={() => setMobileOpen(false)}>
              Food & Treats
            </Link>
            <Link href="/products?category=accessories" className="block text-sm font-medium text-gray-700 hover:text-primary" onClick={() => setMobileOpen(false)}>
              Accessories
            </Link>
            <Link href="/products?category=grooming" className="block text-sm font-medium text-gray-700 hover:text-primary" onClick={() => setMobileOpen(false)}>
              Grooming
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
