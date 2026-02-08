'use client';

import { useState } from 'react';
import Link from 'next/link';

const FUNCTION_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/collect-email`
    : 'https://zmatxebojfaqbvhazkpj.supabase.co/functions/v1/collect-email';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [kvkkConsent, setKvkkConsent] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!kvkkConsent) {
      setStatus('error');
      setMessage('KVKK onayı zorunludur.');
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch(FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, kvkk_consent: kvkkConsent }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus('error');
        setMessage(data.error ?? 'Bir hata oluştu.');
        return;
      }

      setStatus('success');
      setMessage(data.message ?? 'Teşekkürler!');
      setEmail('');
      setKvkkConsent(false);
    } catch {
      setStatus('error');
      setMessage('Bağlantı hatası. Lütfen tekrar deneyin.');
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
        <svg
          className="mx-auto h-10 w-10 text-green-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <p className="mt-3 font-semibold text-green-800">{message}</p>
      </div>
    );
  }

  return (
    <section className="border-t border-gray-100 bg-gray-50 py-16">
      <div className="mx-auto max-w-xl px-6 text-center">
        <h2 className="text-2xl font-extrabold text-gray-900">Haberdar Olun</h2>
        <p className="mt-2 text-sm text-gray-600">
          Yeni özellikler ve güncellemelerden ilk siz haberdar olun.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="flex gap-2">
            <input
              type="email"
              required
              placeholder="E-posta adresiniz"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              {status === 'loading' ? '...' : 'Gönder'}
            </button>
          </div>

          <label className="flex items-start gap-2 text-left">
            <input
              type="checkbox"
              checked={kvkkConsent}
              onChange={(e) => setKvkkConsent(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
            />
            <span className="text-xs text-gray-500">
              <Link href="/privacy" className="text-orange-500 underline">
                Gizlilik Politikası
              </Link>
              &apos;nı okudum ve kişisel verilerimin işlenmesini kabul ediyorum.
            </span>
          </label>

          {status === 'error' && (
            <p className="text-sm text-red-600">{message}</p>
          )}
        </form>
      </div>
    </section>
  );
}
