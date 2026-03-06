'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Package, ShoppingBag, Users, DollarSign, Sprout } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    recentOrders: [] as any[],
  });
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchStats = async () => {
    try {
      const [productsSnap, ordersSnap, customersSnap] = await Promise.all([
        getDocs(collection(db, 'shopProducts')),
        getDocs(query(collection(db, 'shopOrders'), orderBy('createdAt', 'desc'))),
        getDocs(collection(db, 'shopUsers')),
      ]);

      const orders = ordersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const totalRevenue = orders.reduce((s: number, o: any) => s + (o.total || 0), 0);

      setStats({
        totalProducts: productsSnap.size,
        totalOrders: ordersSnap.size,
        totalRevenue,
        totalCustomers: customersSnap.size,
        recentOrders: orders.slice(0, 5),
      });
    } catch (e) {
      console.error('Error fetching stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSeedProducts = async () => {
    if (!user?.email) return;
    setSeeding(true);
    try {
      const res = await fetch('/api/seed-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: user.email }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Seeded ${data.count} products!`);
        fetchStats();
      } else {
        toast.error(data.error || 'Failed to seed');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading dashboard...</div>;
  }

  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: DollarSign, color: 'bg-green-50 text-green-600' },
    { label: 'Orders', value: stats.totalOrders.toString(), icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
    { label: 'Products', value: stats.totalProducts.toString(), icon: Package, color: 'bg-purple-50 text-purple-600' },
    { label: 'Customers', value: stats.totalCustomers.toString(), icon: Users, color: 'bg-orange-50 text-orange-600' },
  ];

  return (
    <div>
      {/* Seed Products */}
      {stats.totalProducts === 0 && (
        <div className="mb-8 bg-white rounded-xl border border-dashed border-primary/30 p-6 text-center">
          <Sprout className="w-10 h-10 text-primary mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 mb-1">No products in your store yet</h3>
          <p className="text-sm text-gray-500 mb-4">Seed 12 placeholder products to get started quickly.</p>
          <button
            onClick={handleSeedProducts}
            disabled={seeding}
            className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors"
          >
            {seeding ? 'Seeding...' : 'Seed Placeholder Products'}
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Recent Orders</h2>
        </div>
        {stats.recentOrders.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No orders yet</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {stats.recentOrders.map((order: any) => (
              <div key={order.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-gray-500">{order.userEmail}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{formatPrice(order.total || 0)}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    order.status === 'paid' ? 'bg-green-50 text-green-600' :
                    order.status === 'shipped' ? 'bg-blue-50 text-blue-600' :
                    'bg-gray-50 text-gray-600'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
