'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, ShieldCheck, Heart, Star, PawPrint, Sparkles } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { PLACEHOLDER_PRODUCTS } from '@/lib/placeholder-products';
import { CATEGORIES } from '@/lib/types';

const featuredProducts = PLACEHOLDER_PRODUCTS.filter((p) => p.isFeatured).slice(0, 6);

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-white to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-6">
                <Sparkles className="w-4 h-4" /> New arrivals every week
              </span>
              <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
                Everything Your Pet
                <br />
                <span className="text-primary">Needs & Loves</span>
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                Premium toys, treats, accessories, and grooming essentials — curated for happy, healthy pets. Free shipping on orders over $50.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/products"
                  className="px-8 py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-colors shadow-lg shadow-primary/25 flex items-center gap-2"
                >
                  Shop Now <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/products?category=toys"
                  className="px-8 py-3.5 bg-white text-gray-700 font-semibold rounded-xl border border-gray-200 hover:border-primary hover:text-primary transition-colors"
                >
                  Browse Toys
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Floating emojis decoration */}
          <div className="absolute top-20 left-10 text-5xl opacity-20 animate-bounce" style={{ animationDelay: '0s' }}>🐕</div>
          <div className="absolute top-40 right-16 text-4xl opacity-20 animate-bounce" style={{ animationDelay: '0.5s' }}>🐈</div>
          <div className="absolute bottom-20 left-1/4 text-3xl opacity-20 animate-bounce" style={{ animationDelay: '1s' }}>🦴</div>
          <div className="absolute bottom-32 right-1/4 text-4xl opacity-20 animate-bounce" style={{ animationDelay: '1.5s' }}>🎾</div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="border-y border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, text: 'Free Shipping $50+' },
              { icon: ShieldCheck, text: '30-Day Returns' },
              { icon: Heart, text: 'Vet Approved' },
              { icon: Star, text: '4.9★ Rated' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center justify-center gap-2 text-sm font-medium text-gray-600">
                <Icon className="w-5 h-5 text-primary" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Shop by Category</h2>
            <p className="text-gray-500">Find exactly what your pet needs</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.value}
                href={`/products?category=${cat.value}`}
                className="group relative bg-white rounded-2xl border border-gray-100 p-6 text-center hover:border-primary hover:shadow-lg transition-all duration-300"
              >
                <span className="text-4xl mb-3 block">{cat.emoji}</span>
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-primary transition-colors">
                  {cat.label}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 sm:py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
              <p className="text-gray-500">Our most popular picks for your pet</p>
            </div>
            <Link
              href="/products"
              className="hidden sm:flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              View All Products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary to-primary-dark rounded-3xl p-10 sm:p-16 text-center text-white">
            <PawPrint className="w-12 h-12 mx-auto mb-4 opacity-80" />
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Your Pet Deserves the Best
            </h2>
            <p className="text-lg text-white/80 max-w-xl mx-auto mb-8">
              Join thousands of happy pet parents. Sign up for exclusive deals, new product alerts, and 10% off your first order.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-primary font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-lg"
            >
              Create Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
