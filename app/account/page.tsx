'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Package, User, LogOut, ShieldCheck, MapPin, CreditCard, Phone, Mail, Edit2, Plus, Trash2, Check, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ShippingAddress, PaymentMethod } from '@/lib/types';
import { toast } from 'sonner';

export default function AccountPage() {
  const { user, shopUser, signOut, loading } = useAuth();
  const router = useRouter();
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({ name: '', phone: '' });
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [editingAddress, setEditingAddress] = useState<ShippingAddress | null>(null);
  const [editingPayment, setEditingPayment] = useState<PaymentMethod | null>(null);

  useEffect(() => {
    console.log('Account page - shopUser:', shopUser);
    if (shopUser) {
      setProfileData({ name: shopUser.name, phone: shopUser.phone || '' });
      setAddresses(shopUser.shippingAddresses || []);
      setPaymentMethods(shopUser.paymentMethods || []);
    }
  }, [shopUser]);

  if (!loading && !user) {
    router.push('/login');
    return null;
  }

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-400">Loading...</div>;
  }

  const saveProfile = async () => {
    if (!shopUser) return;
    try {
      await updateDoc(doc(db, 'shopUsers', shopUser.id), {
        name: profileData.name,
        phone: profileData.phone || null,
      });
      toast.success('Profile updated');
      setEditingProfile(false);
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const addAddress = async (address: Omit<ShippingAddress, 'id'>) => {
    if (!shopUser) return;
    const newAddress = { ...address, id: `addr_${Date.now()}` };
    const updated = [...addresses, newAddress];
    setAddresses(updated);
    await updateDoc(doc(db, 'shopUsers', shopUser.id), { shippingAddresses: updated });
    toast.success('Address added');
  };

  const updateAddress = async (address: ShippingAddress) => {
    if (!shopUser) return;
    const updated = addresses.map(a => a.id === address.id ? address : a);
    setAddresses(updated);
    await updateDoc(doc(db, 'shopUsers', shopUser.id), { shippingAddresses: updated });
    toast.success('Address updated');
  };

  const deleteAddress = async (id: string) => {
    if (!shopUser) return;
    const updated = addresses.filter(a => a.id !== id);
    setAddresses(updated);
    await updateDoc(doc(db, 'shopUsers', shopUser.id), { shippingAddresses: updated });
    toast.success('Address removed');
  };

  const addPaymentMethod = async (payment: Omit<PaymentMethod, 'id'>) => {
    if (!shopUser) return;
    const newPayment = { ...payment, id: `pay_${Date.now()}` };
    const updated = [...paymentMethods, newPayment];
    setPaymentMethods(updated);
    await updateDoc(doc(db, 'shopUsers', shopUser.id), { paymentMethods: updated });
    toast.success('Payment method added');
  };

  const deletePaymentMethod = async (id: string) => {
    if (!shopUser) return;
    const updated = paymentMethods.filter(p => p.id !== id);
    setPaymentMethods(updated);
    await updateDoc(doc(db, 'shopUsers', shopUser.id), { paymentMethods: updated });
    toast.success('Payment method removed');
  };

  const updatePaymentMethod = async (payment: PaymentMethod) => {
    if (!shopUser) return;
    const updated = paymentMethods.map(p => p.id === payment.id ? payment : p);
    setPaymentMethods(updated);
    await updateDoc(doc(db, 'shopUsers', shopUser.id), { paymentMethods: updated });
    toast.success('Payment method updated');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
        {shopUser?.isAdmin && (
          <Link
            href="/admin"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors"
          >
            <ShieldCheck className="w-4 h-4" /> Admin Dashboard
          </Link>
        )}
      </div>

      {/* Profile Section */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Profile Information</h2>
          <button
            onClick={() => setEditingProfile(!editingProfile)}
            className="p-2 text-gray-400 hover:text-primary transition-colors"
          >
            {editingProfile ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
          </button>
        </div>

        {editingProfile ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                value={profileData.phone}
                onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                placeholder="+1 (555) 123-4567"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={saveProfile}
                className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors"
              >
                Save Changes
              </button>
              <button
                onClick={() => {
                  setEditingProfile(false);
                  setProfileData({ name: shopUser?.name || '', phone: shopUser?.phone || '' });
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">Name:</span>
              <span className="text-sm font-medium text-gray-900">{shopUser?.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">Email:</span>
              <span className="text-sm font-medium text-gray-900">{shopUser?.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">Phone:</span>
              <span className="text-sm font-medium text-gray-900">{shopUser?.phone || 'Not provided'}</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link
          href="/account/orders"
          className="flex items-center gap-4 bg-white rounded-xl border border-gray-100 p-5 hover:border-primary hover:shadow-md transition-all"
        >
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">My Orders</h3>
            <p className="text-sm text-gray-500">Track and manage your orders</p>
          </div>
        </Link>
      </div>

      {/* Shipping Addresses */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Shipping Addresses</h2>
          <button
            onClick={() => setEditingAddress({ id: '', name: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: '', isDefault: false })}
            className="flex items-center gap-2 px-3 py-1.5 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Address
          </button>
        </div>

        {editingAddress && (
          <AddressForm
            address={editingAddress}
            onSave={editingAddress.id ? updateAddress : addAddress}
            onCancel={() => setEditingAddress(null)}
          />
        )}

        <div className="space-y-3">
          {addresses.map((address) => (
            <div key={address.id} className="flex items-start justify-between p-4 border border-gray-100 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-gray-900">{address.name}</p>
                  {address.isDefault && (
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-semibold rounded-full">Default</span>
                  )}
                </div>
                <p className="text-sm text-gray-600">{address.line1}</p>
                {address.line2 && <p className="text-sm text-gray-600">{address.line2}</p>}
                <p className="text-sm text-gray-600">{address.city}, {address.state} {address.postalCode}</p>
                <p className="text-sm text-gray-600">{address.country}</p>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => setEditingAddress(address)}
                  className="p-1.5 text-gray-400 hover:text-primary transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteAddress(address.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {addresses.length === 0 && !editingAddress && (
            <p className="text-center text-gray-400 py-8">No shipping addresses yet</p>
          )}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Payment Methods</h2>
          <button
            onClick={() => setEditingPayment({ id: '', type: 'card', last4: '', brand: 'visa', expiryMonth: 1, expiryYear: new Date().getFullYear(), isDefault: false })}
            className="flex items-center gap-2 px-3 py-1.5 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Card
          </button>
        </div>

        {editingPayment && (
          <PaymentForm
            payment={editingPayment}
            onSave={editingPayment.id ? (p) => updatePaymentMethod(p) : addPaymentMethod}
            onCancel={() => setEditingPayment(null)}
          />
        )}

        <div className="space-y-3">
          {paymentMethods.map((payment) => (
            <div key={payment.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900 capitalize">{payment.brand}</p>
                    <p className="text-sm text-gray-600">•••• {payment.last4}</p>
                    {payment.isDefault && (
                      <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-semibold rounded-full">Default</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">Expires {payment.expiryMonth}/{payment.expiryYear}</p>
                </div>
              </div>
              <button
                onClick={() => deletePaymentMethod(payment.id)}
                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {paymentMethods.length === 0 && !editingPayment && (
            <p className="text-center text-gray-400 py-8">No payment methods saved</p>
          )}
        </div>
      </div>

      <button
        onClick={async () => {
          await signOut();
          router.push('/');
        }}
        className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
      >
        <LogOut className="w-4 h-4" /> Sign Out
      </button>
    </div>
  );
}

function AddressForm({ address, onSave, onCancel }: { address: ShippingAddress; onSave: (a: any) => Promise<void>; onCancel: () => void }) {
  const [formData, setFormData] = useState(address);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="border border-gray-200 rounded-lg p-4 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Full Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          required
        />
        <input
          type="text"
          placeholder="Country"
          value={formData.country}
          onChange={(e) => setFormData({ ...formData, country: e.target.value })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          required
        />
        <input
          type="text"
          placeholder="Address Line 1"
          value={formData.line1}
          onChange={(e) => setFormData({ ...formData, line1: e.target.value })}
          className="md:col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          required
        />
        <input
          type="text"
          placeholder="Address Line 2 (Optional)"
          value={formData.line2 || ''}
          onChange={(e) => setFormData({ ...formData, line2: e.target.value })}
          className="md:col-span-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
        />
        <input
          type="text"
          placeholder="City"
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          required
        />
        <input
          type="text"
          placeholder="State/Province"
          value={formData.state}
          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          required
        />
        <input
          type="text"
          placeholder="Postal Code"
          value={formData.postalCode}
          onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          required
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.isDefault}
            onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
            className="rounded border-gray-300 text-primary focus:ring-primary"
          />
          <span className="text-sm text-gray-700">Set as default address</span>
        </label>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="submit"
          className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors"
        >
          Save Address
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function PaymentForm({ payment, onSave, onCancel }: { payment: PaymentMethod; onSave: (p: any) => Promise<void>; onCancel: () => void }) {
  const [formData, setFormData] = useState(payment);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="border border-gray-200 rounded-lg p-4 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <select
          value={formData.brand}
          onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
        >
          <option value="visa">Visa</option>
          <option value="mastercard">Mastercard</option>
          <option value="amex">American Express</option>
          <option value="discover">Discover</option>
        </select>
        <input
          type="text"
          placeholder="Last 4 digits"
          value={formData.last4}
          onChange={(e) => setFormData({ ...formData, last4: e.target.value.replace(/\D/g, '').slice(0, 4) })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          maxLength={4}
          required
        />
        <select
          value={formData.expiryMonth}
          onChange={(e) => setFormData({ ...formData, expiryMonth: parseInt(e.target.value) })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>{String(i + 1).padStart(2, '0')}</option>
          ))}
        </select>
        <select
          value={formData.expiryYear}
          onChange={(e) => setFormData({ ...formData, expiryYear: parseInt(e.target.value) })}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <option key={new Date().getFullYear() + i} value={new Date().getFullYear() + i}>
              {new Date().getFullYear() + i}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 md:col-span-2">
          <input
            type="checkbox"
            checked={formData.isDefault}
            onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
            className="rounded border-gray-300 text-primary focus:ring-primary"
          />
          <span className="text-sm text-gray-700">Set as default payment method</span>
        </label>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="submit"
          className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors"
        >
          Save Card
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
