'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ShopUser } from '@/lib/types';
import { Send, Users, Mail, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminEmailsPage() {
  const [customers, setCustomers] = useState<ShopUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [selectAll, setSelectAll] = useState(false);
  const [sentLog, setSentLog] = useState<{ to: string; subject: string; date: string }[]>([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'shopUsers'), orderBy('createdAt', 'desc')));
        const custs = snap.docs.map((d) => d.data() as ShopUser);
        setCustomers(custs);
      } catch (e) {
        console.error('Error fetching customers:', e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedEmails([]);
    } else {
      setSelectedEmails(customers.map((c) => c.email));
    }
    setSelectAll(!selectAll);
  };

  const toggleEmail = (email: string) => {
    setSelectedEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  };

  const handleSend = async () => {
    if (selectedEmails.length === 0) {
      toast.error('Select at least one recipient');
      return;
    }
    if (!subject.trim()) {
      toast.error('Subject is required');
      return;
    }
    if (!body.trim()) {
      toast.error('Email body is required');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: selectedEmails,
          subject: subject.trim(),
          body: body.trim(),
        }),
      });
      const data = await res.json();

      if (data.success) {
        toast.success(`Email sent to ${selectedEmails.length} recipient(s)`);
        setSentLog((prev) => [
          { to: `${selectedEmails.length} recipients`, subject, date: new Date().toLocaleString() },
          ...prev,
        ]);
        setSubject('');
        setBody('');
        setSelectedEmails([]);
        setSelectAll(false);
      } else {
        toast.error(data.error || 'Failed to send email');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-6">Send Email to Customers</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compose */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary" /> Compose Email
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
                placeholder="e.g. New arrivals this week!"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={8}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary resize-none"
                placeholder="Write your email content here... (supports plain text)"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {selectedEmails.length} recipient{selectedEmails.length !== 1 ? 's' : ''} selected
              </span>
              <button
                onClick={handleSend}
                disabled={sending || selectedEmails.length === 0}
                className="flex items-center gap-2 px-5 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Sending...' : 'Send Email'}
              </button>
            </div>
          </div>
        </div>

        {/* Recipients */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" /> Recipients
            </h3>
            <button
              onClick={toggleSelectAll}
              className="text-xs text-primary font-medium hover:underline"
            >
              {selectAll ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          {customers.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No customers found</p>
          ) : (
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {customers.map((customer) => (
                <label
                  key={customer.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedEmails.includes(customer.email)}
                    onChange={() => toggleEmail(customer.email)}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{customer.name}</p>
                    <p className="text-xs text-gray-500 truncate">{customer.email}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sent Log */}
      {sentLog.length > 0 && (
        <div className="mt-8 bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Recently Sent</h3>
          <div className="space-y-2">
            {sentLog.map((entry, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                <span className="text-gray-900 font-medium">{entry.subject}</span>
                <span className="text-gray-400">→ {entry.to}</span>
                <span className="text-gray-400 text-xs ml-auto">{entry.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
