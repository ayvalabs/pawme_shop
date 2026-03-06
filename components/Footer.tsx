'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Image src="/favicon.svg" alt="PawMe" width={36} height={36} className="rounded-lg" />
              <span className="text-xl font-bold text-white">
                PawMe <span className="text-primary-light">Shop</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 max-w-sm">
              Premium pet products and accessories for your furry family members.
              Everything your pet needs, delivered to your door.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Shop</h4>
            <ul className="space-y-2">
              <li><Link href="/products" className="text-sm hover:text-white transition-colors">All Products</Link></li>
              <li><Link href="/products?category=toys" className="text-sm hover:text-white transition-colors">Toys</Link></li>
              <li><Link href="/products?category=food" className="text-sm hover:text-white transition-colors">Food & Treats</Link></li>
              <li><Link href="/products?category=accessories" className="text-sm hover:text-white transition-colors">Accessories</Link></li>
              <li><Link href="/products?category=grooming" className="text-sm hover:text-white transition-colors">Grooming</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h4>
            <ul className="space-y-2">
              <li><Link href="/account" className="text-sm hover:text-white transition-colors">My Account</Link></li>
              <li><Link href="/account/orders" className="text-sm hover:text-white transition-colors">Order Tracking</Link></li>
              <li><a href="mailto:shop@ayvalabs.com" className="text-sm hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} PawMe by Ayva Labs. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
