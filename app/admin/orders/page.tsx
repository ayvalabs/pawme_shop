'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Order } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';
import { Package, Truck, CheckCircle, XCircle, Clock } from 'lucide-react';

const STATUS_OPTIONS = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] as const;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<(Order & { docId: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchOrders = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'shopOrders'), orderBy('createdAt', 'desc')));
      setOrders(snap.docs.map((d) => ({ docId: d.id, ...d.data() } as Order & { docId: string })));
    } catch (e) {
      console.error('Error fetching orders:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (docId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'shopOrders', docId), {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });
      toast.success(`Order status updated to ${newStatus}`);
      fetchOrders();
    } catch (e: any) {
      toast.error(e.message || 'Failed to update');
    }
  };

  const updateTracking = async (docId: string) => {
    const trackingNumber = prompt('Enter tracking number:');
    if (!trackingNumber) return;
    try {
      await updateDoc(doc(db, 'shopOrders', docId), {
        trackingNumber,
        status: 'shipped',
        updatedAt: new Date().toISOString(),
      });
      toast.success('Tracking number added');
      fetchOrders();
    } catch (e: any) {
      toast.error(e.message || 'Failed to update');
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading orders...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Orders ({orders.length})</h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-100">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No orders found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div key={order.docId} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-sm font-bold text-gray-900">Order #{order.docId.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-gray-500">{order.userEmail} • {new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.docId, e.target.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-0 focus:outline-none focus:ring-2 focus:ring-primary ${
                      order.status === 'paid' ? 'bg-green-50 text-green-700' :
                      order.status === 'shipped' ? 'bg-blue-50 text-blue-700' :
                      order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' :
                      order.status === 'cancelled' || order.status === 'refunded' ? 'bg-red-50 text-red-700' :
                      'bg-gray-50 text-gray-700'
                    }`}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => updateTracking(order.docId)}
                    className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1"
                  >
                    <Truck className="w-3.5 h-3.5" /> Tracking
                  </button>
                </div>
              </div>

              <div className="space-y-1 mb-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.productName} × {item.quantity}</span>
                    <span className="font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-3 border-t border-gray-100">
                <span className="text-sm font-bold text-gray-900">Total</span>
                <span className="text-sm font-bold text-gray-900">{formatPrice(order.total)}</span>
              </div>

              {order.trackingNumber && (
                <p className="mt-2 text-xs text-gray-500">
                  Tracking: <span className="font-mono text-gray-700">{order.trackingNumber}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
